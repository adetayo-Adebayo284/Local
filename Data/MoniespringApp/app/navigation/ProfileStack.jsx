import ChgeEmailScrn from "../screens/home/profile/chgemail/ChgeEmailScrn";
import KycLevelScrn from "../screens/home/profile/kyclevel/KycLevelScrn";
import UserProfileScrn from "../screens/home/profile/UserProfileScrn";
import ChangeAvatarScrn from "../screens/home/profile/changeAvatar/ChangeAvatarScrn";
import ChangeNicknameScrn from "../screens/home/profile/changeNickname/ChangeNicknameScrn";

export const profileScreens = [
  {
    name: "UserProfileScrn",
    component: UserProfileScrn,
    options: { title: "My Profile" },
  },
  {
    name: "ChgeEmailScrn",
    component: ChgeEmailScrn,
    options: { title: "" },
  },
  {
    name: "ChangeAvatarScrn",
    component: ChangeAvatarScrn,
    options: { title: "Profile Avatar" },
  },
  {
    name: "KycLevelScrn",
    component: KycLevelScrn,
    options: { title: "KYC Levels" },
  },
  {
    name: "ChangeNicknameScrn",
    component: ChangeNicknameScrn,
    options: { title: "Change Nickname" },
  },
];
