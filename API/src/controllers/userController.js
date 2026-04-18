import { register, login, deleteAccount, verifyEmail, resendVerification } from "../services/userService.js";
import { invalidateToken } from "../services/tokenService.js";

export async function registerUser(req, res) {
  try {
    const user = await register(req.body);
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function loginUser(req, res) {
  try {
    const token = await login(req.body);
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 8 * 60 * 60 * 1000,
    });
    res.status(200).json({ message: "Login realizado com sucesso!" });
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
}

function maskEmail(email) {
  const [local, domain] = email.split("@");
  const visible = local.slice(0, 2);
  return `${visible}***@${domain}`;
}

export async function meUser(req, res) {
  const { id, name, email } = req.user;
  res.status(200).json({ id, name, email: maskEmail(email) });
}

export async function verifyEmailUser(req, res) {
  try {
    const { email, code } = req.body;
    await verifyEmail(email, code);
    res.status(200).json({ message: "E-mail verificado com sucesso!" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function resendVerificationUser(req, res) {
  try {
    const { email } = req.body;
    await resendVerification(email);
    res.status(200).json({ message: "Código reenviado!" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function deleteAccountUser(req, res) {
  try {
    const { email } = req.body;
    await deleteAccount(req.user.id, email);
    res.clearCookie("token");
    res.status(200).json({ message: "Conta deletada com sucesso!" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function logoutUser(req, res) {
  try {
    const token = req.cookies.token;
    await invalidateToken(token);
    res.clearCookie("token");
    res.status(200).json({ message: "Logout realizado com sucesso!" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}
