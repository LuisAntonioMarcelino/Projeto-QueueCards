import {
  getMembers,
  inviteMember,
  changeMemberRole,
  kickMember,
} from "../services/memberService.js";

export async function listMembers(req, res) {
  try {
    const members = await getMembers(req.params.id, req.user.id);
    res.status(200).json(members);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function addMember(req, res) {
  try {
    const member = await inviteMember(req.params.id, req.user.id, req.body);
    res.status(201).json(member);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function updateMember(req, res) {
  try {
    const result = await changeMemberRole(
      req.params.id,
      req.user.id,
      req.params.userId,
      req.body.role
    );
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function deleteMember(req, res) {
  try {
    const result = await kickMember(req.params.id, req.user.id, req.params.userId);
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}
