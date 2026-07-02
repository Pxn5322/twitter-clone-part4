import { Button, Col, Image, Row, Modal, Form } from "react-bootstrap";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, getAuth, GoogleAuthProvider, RecaptchaVerifier, signInWithEmailAndPassword, signInWithPhoneNumber, signInWithPopup } from "firebase/auth";
import { AuthContext } from "../components/AuthProvider";

export default function AuthPage() {
  const loginImage = "https://sig1.co/img-twitter-1";;

  // Possible values: null (no modal shows), "Login", "SignUp"
  const [modalShow, setModalShow] = useState(null);
  const handleShowSignUp = () => setModalShow("SignUp");
  const handleShowLogin = () => setModalShow("Login");
  const handleShowPhone = () => setModalShow("Phone");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const auth = getAuth();
  const { currentUser } = useContext(AuthContext);

  useEffect(() => {
    if (currentUser) {
      navigate("/profile")
    }
  }, [currentUser, navigate])

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await createUserWithEmailAndPassword(
        auth,
        username,
        password
      );
      console.log(res.user);
    } catch (error) {
      console.error(error);
      setError(error.message);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await signInWithEmailAndPassword(auth, username, password);
    } catch (error) {
      console.error("Status:", error.response?.status);
      console.error("Error data:", error.response?.data);
      console.error("Full error:", error);
      setError(error.message);
    }
  };

  const provider = new GoogleAuthProvider();
  const handleGoogleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error(error);
      setError(error.message);
    }
  }

  const setupRecaptcha = () => {
    if (window.recaptchaVerifier) return;

    window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      size: 'invisible',
      callback: () => {
        console.log("reCAPTCHA solved");
      }
    });

    window.recaptchaVerifier.render();
  }

  const sendVerificationCode = async () => {
    setError('');
    try {
      setupRecaptcha();

      const result = await signInWithPhoneNumber(auth, phoneNumber, window.recaptchaVerifier);

      setConfirmationResult(result);
    } catch (error) {
      console.error(error);
      setError(error.message);
    }
  }

  const verifyCode = async (e) => {
    e.preventDefault();
    setError('');

    if (!confirmationResult) {
      setError("Please request a verification code first.");
      return;
    }
    try {
      const result = await confirmationResult.confirm(verificationCode);
      handleClose();
      console.log(result.user);

      navigate("/profile");
    } catch (error) {
      console.error(error);
      setError(error.message);
    }
  }

  const handleClose = () => setModalShow(null);

  return (
    <Row>
      <Col sm={6}>
        <Image src={loginImage} fluid />
      </Col>
      <Col sm={6} className="p-4">
        <i className="bi bi-twitter" style={{ fontSize: 50, color: "dodgerblue" }}></i>

        <p className="mt-5" style={{ fontSize: 64 }}>Happening Now</p>
        <h2 className="my-5" style={{ fontSize: 31 }}>Join Twitter Today.</h2>

        <Col sm={5} className="d-grid gap-2">
          <Button className="rounded-pill" variant="outline-dark" onClick={handleShowPhone}>
            <i className="bi bi-telephone"></i> Sign up with Phone
          </Button>
          <Button className="rounded-pill" variant="outline-dark" onClick={handleGoogleLogin}>
            <i className="bi bi-google"></i> Sign up with Google
          </Button>
          <Button className="rounded-pill" variant="outline-dark">
            <i className="bi bi-apple"></i> Sign up with Apple
          </Button>
          <Button className="rounded-pill" variant="outline-dark">
            <i className="bi bi-facebook"></i> Sign up with Facebook
          </Button>
          <p style={{ textAlign: "center" }}>or</p>
          <Button className="rounded-pill" onClick={handleShowSignUp}>
            Create an account
          </Button>
          <p style={{ fontSize: "12px" }}>
            By signing up, you agree to the Terms of Service and Privacy Policy,
            including Cookie Use.
          </p>

          <p className="mt-5" style={{ fontWeight: "bold" }}>
            Already have an account?
          </p>
          <Button
            className="rounded-pill"
            variant="outline-primary"
            onClick={handleShowLogin}
          >
            Sign in
          </Button>
        </Col>
      </Col>

      <Modal
        show={modalShow === "Login" || modalShow === "SignUp"}
        onHide={handleClose}
        animation={false}
        centered
      >
        <Modal.Body>
          <h2 className="mb-4" style={{ fontWeight: "bold" }}>
            {modalShow === "SignUp"
              ? "Create your account"
              : "Log in to your account"}
          </h2>
          <Form
            className="d-grid gap-2 px-5"
            onSubmit={modalShow === "SignUp" ? handleSignUp : handleLogin}
          >
            <Form.Group className="mb-3" controlId="formBasicEmail">
              <Form.Control
                onChange={(e) => setUsername(e.target.value)}
                type="email"
                placeholder="Enter username"
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="formBasicPassword">
              <Form.Control
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                placeholder="Password"
              />
            </Form.Group>
            <p style={{ fontSize: "12px" }}>
              By signing up, you agree to the Terms of Service and Privacy
              Policy, including Cookie Use. SigmaTweets may use your contact
              information, including your email address and phone number for
              purposes outlined in our Privacy Policy, like keeping your account
              secure and personalising our services, including ads. Learn more.
              Others will be able to find you by email or phone number, when
              provided, unless you choose otherwise here.
            </p>

            {error && <p className="text-danger">{error}</p>}

            <Button className="rounded-pill" type="submit">
              {modalShow === "SignUp" ? "Sign up" : "Log in"}
            </Button>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal show={modalShow === "Phone"} onHide={handleClose} animation={false} centered>
        <Modal.Body>
          <h2 className="mb-4" style={{ fontWeight: "bold" }}>Login with Phone</h2>
          <Form className="d-grid gap-2 px-5" onSubmit={verifyCode}>
            <Form.Group className="mb-3" controlId="formBasicPhone">
              <Form.Control type="tel" placeholder="+60123456789" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
            </Form.Group>

            <Button type="button" className="mb-3" onClick={sendVerificationCode}>Send Verification Code</Button>

            {confirmationResult && (
              <>
                <Form.Group className="mb-3">
                  <Form.Control placeholder="Verification Code" value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} />
                </Form.Group>

                <Button className="rounded-pill" type="submit">Verify & Login</Button>
              </>
            )}

            <p style={{ fontSize: "12px" }}>
              By signing up, you agree to the Terms of Service and Privacy
              Policy, including Cookie Use. SigmaTweets may use your contact
              information, including your email address and phone number for
              purposes outlined in our Privacy Policy, like keeping your account
              secure and personalising our services, including ads. Learn more.
              Others will be able to find you by email or phone number, when
              provided, unless you choose otherwise here.
            </p>

            <div id="recaptcha-container"></div>

            {error && <p className="text-danger">{error}</p>}
          </Form>
        </Modal.Body>
      </Modal>
    </Row>
  );
}