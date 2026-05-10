import { AvatarFileViewUrl } from "./AvatarFileUrl";

const fileIds = [
  "68e0716b000fd738caa9", //AVATAR-1
  "68e0717f002dfa2af714", //AVATAR-2
  "68e071880010b5f86e40", //AVATAR-3
  "68e07195001bcdf1440f", //AVATAR-4
  "68e071a2001d16becbb8", //AVATAR-5
  "68e071ab001b7ab773c1",
  "68e661d00012d015da9c",
  "68e661dc0000a82a162f",
  "68e6623a0008eae4d2f3",
  "68e66255000d67baf2f4",
  "68e662910039008d136e",
  "68e662ac003199f02d33",
];

export const AvatarData = fileIds.map((fid, i) => ({
  id: String(i + 1),
  uri: AvatarFileViewUrl(fid),
}));

export const AvatarFileIds = fileIds;
