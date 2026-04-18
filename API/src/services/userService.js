import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {
  findByEmail,
  findById,
  createUser,
  deleteUser,
  saveVerificationCode,
  markUserVerified,
} from "../repositories/userRepository.js";
import { sendVerificationEmail } from "./emailService.js";

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function register({ name, email, password }) {
  const existing = await findByEmail(email);
  if (existing) {
    throw new Error("Email já cadastrado!");
  }

  const password_hash = await bcrypt.hash(password, 10);
  const id = await createUser({ name, email, password_hash });

  const code = generateCode();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos
  await saveVerificationCode(id, code, expiresAt);
  await sendVerificationEmail(email, code);

  return { id, name, email };
}

export async function verifyEmail(email, code) {
  const user = await findByEmail(email);
  if (!user) throw new Error("Usuário não encontrado!");

  if (user.verified) throw new Error("Conta já verificada!");

  if (!user.verification_code || user.verification_code !== code) {
    throw new Error("Código inválido!");
  }

  if (new Date() > new Date(user.verification_expires_at)) {
    throw new Error("Código expirado! Solicite um novo.");
  }

  await markUserVerified(user.id);
  return { message: "E-mail verificado com sucesso!" };
}

export async function resendVerification(email) {
  const user = await findByEmail(email);
  if (!user) throw new Error("Usuário não encontrado!");
  if (user.verified) throw new Error("Conta já verificada!");

  const code = generateCode();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await saveVerificationCode(user.id, code, expiresAt);
  await sendVerificationEmail(email, code);

  return { message: "Código reenviado!" };
}

export async function login({ email, password }) {
  const user = await findByEmail(email);
  if (!user) {
    throw new Error("Credenciais inválidas!");
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    throw new Error("Credenciais inválidas!");
  }

  if (!user.verified) {
    throw new Error("E-mail não verificado! Confirme seu cadastro antes de entrar.");
  }

  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN },
  );

  return token;
}

export async function deleteAccount(id, emailConfirmation) {
  const user = await findById(id);
  if (!user) throw new Error("Usuário não encontrado!");

  if (user.email.toLowerCase() !== emailConfirmation.toLowerCase()) {
    throw new Error("E-mail incorreto. Confirme o e-mail da sua conta.");
  }

  await deleteUser(id);
  return { message: "Conta deletada com sucesso!" };
}
