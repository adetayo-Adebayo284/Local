// handlePinFailure.js
import {
  getAttempts,
  setAttempts,
  startLockout,
} from "../../../utils/login/pinLock";
import ErrorImage from "../../../../assets/animations/failed.json";

export async function handlePinFailure({
  userId,
  setModal, // pass the setter
  enableLockout = true,
  message,
  messageParts,
}) {
  if (enableLockout) {
    const attemptsLeft = await getAttempts(userId);
    const newAttempts = attemptsLeft - 1;

    if (newAttempts <= 0) {
      await startLockout(userId);
      setModal({
        visible: true,
        desc: messageParts ?? {
          parts: [
            "You have entered an incorrect PIN multiple times. Try again in ",
            { text: "2:00", bold: true },
            " minutes.",
          ],
        },
        image: ErrorImage,
      });
    } else {
      await setAttempts(userId, newAttempts);
      setModal({
        visible: true,
        desc: messageParts ?? {
          parts: [
            "Incorrect PIN. You have ",
            { text: `${newAttempts}`, bold: true },
            " attempts left before your account will be locked for 2 minutes.",
          ],
        },
        image: ErrorImage,
      });
    }
  } else {
    setModal({
      visible: true,
      desc: message ?? "You have entered an incorrect PIN.",
      image: ErrorImage,
    });
  }
}
