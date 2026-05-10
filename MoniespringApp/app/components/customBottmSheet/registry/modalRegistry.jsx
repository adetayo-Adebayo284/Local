import { Colors } from "../../../constants/Colors";

export const modalRegistry = {
  logout: {
    contentProps: {
      sheetTitle: "Log Out?",
      sheetDescription: "Are you sure you want to log out? retries 2 attemps",
      cancelText: "Cancel",
      confirmText: "Log out",
      sheetBtn: true,
      primaryFillsRest: true,
      primaryIsConfirm: true,
      secondaryWidth: 110,
    },
  },
  paymentPinIncorrect: {
    contentProps: {
      sheetTitle: "Incorrect PIN",
      sheetDescription:
        "Incorrect PIN entered. You have {{retries}} attempts remaining.",
      cancelText: "Forgot PIN",
      confirmText: "Retry",
      sheetBtn: true,
      primaryFillsRest: true,
      primaryIsConfirm: true,
      secondaryWidth: 110,
    },
  },
  paymentPinFailed: {
    contentProps: {
      sheetTitle: "Change PIN Failed",
      sheetDescription: "Could not update payment PIN. Please try again.",
      confirmText: "Retry",
      sheetBtn: true,
      singleBtn: true,
    },
  },
  changeNicknameSuc: {
    contentProps: {
      sheetTitle: "Success",
      sheetDescription: "Nickname updated successfully.",
      confirmText: "Okay",
      sheetBtn: true,
      singleBtn: true,
    },
  },
  insuffficientBal: {
    contentProps: {
      sheetTitle: "Insufficient balance",
      sheetDescription:
        "Your account balance is insufficient for this transaction.",
      confirmText: "Add money",
      sheetBtn: true,
      singleBtn: true,
      descriptionColor: Colors.failed,
    },
  },
  feedBackrateErr: {
    contentProps: {
      sheetTitle: "Validation Error",
      sheetDescription:
        "Please select at least one type and write at least 10 characters.",
      confirmText: "Got it",
      sheetBtn: true,
      singleBtn: true,
      descriptionColor: Colors.failed,
    },
  },
  feedBackrateSuc: {
    contentProps: {
      sheetTitle: "Success",
      sheetDescription:
        "We really appreciate your time! Your feedback is now with our team and helps us serve you better.",
      confirmText: "Okay",
      sheetBtn: true,
      singleBtn: true,
    
    },
  },
};
