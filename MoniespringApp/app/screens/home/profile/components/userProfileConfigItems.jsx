// userProfileConfigItems.jsx

const userProfileConfigItems = [
  {
    id: 20,
    section: 1,
    title: "Account Number",
    field: "mobile",
    transform: "slice1",
    screen: "AccountNumberScreen",
  },
  {
    id: 21,
    section: 1,
    title: "Email",
    field: "email",
    screen: "ChgeEmailScrn",
  },
//   {
//     id: 22,
//     section: 1,
//     title: "KYC Level",
//     value: "Tier 1",
//     screen: "KycLevelScreen",
//   },
  {
    id: 23,
    section: 2,
    title: "Full Name",
    value: "owolana toluwalope bamidele",
    screen: null,
    showArrow: false,
  },
  {
    id: 24,
    section: 2,
    title: "Gender",
    value: "Male",
    screen: null,
    showArrow: false,
  },
  {
    id: 25,
    section: 2,
    title: "Nickname",
    value: "Set a Nickname",
    screen: "ChangeNicknameScrn",
  },
  {
    id: 26,
    section: 2,
    title: "Date of birth",
    value: "Jul **, **",
    screen: null,
    showArrow: false,
  },
  {
    id: 27,
    section: 2,
    title: "Mobile Number",
    field: "mobile",
    screen: "MobileScreen",
    showArrow: false,
  },
  {
    id: 28,
    section: 3,
    title: "Address",
    value: "",
    screen: "AddressScreen",
  },
];

export default userProfileConfigItems;
