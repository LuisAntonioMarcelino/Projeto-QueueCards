import { findByEmail } from "../repositories/userRepository.js";
import { findById as findProjectById } from "../repositories/projectRepository.js";
import {
  findMembersByProject,
  findMember,
  addMember,
  updateMemberRole,
  removeMember,
  getUserRole,
} from "../repositories/memberRepository.js";

function maskEmail(email) {
  const [local, domain] = email.split("@");
  return `${local.slice(0, 2)}***@${domain}`;
}

export async function getMembers(project_id, requester_id) {
  const role = await getUserRole(project_id, requester_id);
  if (!role) throw new Error("Acesso negado!");

  const members = await findMembersByProject(project_id);
  return members.map((m) => ({ ...m, email: maskEmail(m.email) }));
}

export async function inviteMember(project_id, requester_id, { email, role }) {
  // Apenas o dono pode convidar
  const project = await findProjectById(project_id);
  if (!project) throw new Error("Projeto não encontrado!");
  if (project.user_owner != requester_id) throw new Error("Apenas o dono pode adicionar membros!");

  if (!["writer", "reader"].includes(role)) throw new Error("Papel inválido! Use 'writer' ou 'reader'.");

  const user = await findByEmail(email);
  if (!user) throw new Error("Usuário não encontrado com esse e-mail!");
  if (user.id === requester_id) throw new Error("Você já é o dono do projeto!");

  const existing = await findMember(project_id, user.id);
  if (existing) throw new Error("Esse usuário já é membro do projeto!");

  await addMember(project_id, user.id, role);
  return {
    user_id: user.id,
    name: user.name,
    email: maskEmail(user.email),
    role,
  };
}

export async function changeMemberRole(project_id, requester_id, target_user_id, role) {
  const project = await findProjectById(project_id);
  if (!project) throw new Error("Projeto não encontrado!");
  if (project.user_owner != requester_id) throw new Error("Apenas o dono pode alterar papéis!");

  if (!["writer", "reader"].includes(role)) throw new Error("Papel inválido!");

  const member = await findMember(project_id, target_user_id);
  if (!member) throw new Error("Membro não encontrado!");

  await updateMemberRole(project_id, target_user_id, role);
  return { user_id: target_user_id, role };
}

export async function kickMember(project_id, requester_id, target_user_id) {
  const project = await findProjectById(project_id);
  if (!project) throw new Error("Projeto não encontrado!");
  if (project.user_owner != requester_id) throw new Error("Apenas o dono pode remover membros!");

  const member = await findMember(project_id, target_user_id);
  if (!member) throw new Error("Membro não encontrado!");

  await removeMember(project_id, target_user_id);
  return { message: "Membro removido com sucesso!" };
}
