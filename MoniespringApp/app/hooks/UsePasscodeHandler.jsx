import { useState, useEffect, useRef } from "react";

export const UsePasscodeHandler = ({
  pinLength = 6,
  groupMode = "AB",
  onSingleComplete,
  validationType = "passcode",
}) => {
  const [pin, setPin] = useState(Array(pinLength).fill(""));
  const [confirmPin, setConfirmPin] = useState(Array(pinLength).fill(""));
  const [activeGroup, setActiveGroup] = useState("pin");
  const [activeIndex, setActiveIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const successText =
    validationType === "paymentPin"
      ? "PIN MATCHED SUCCESSFULLY"
      : "PASSCODE MATCHED SUCCESSFULLY";

  const isPasscodeMatched = successMessage === successText;

  const keypadRef = useRef();

  // Update activeIndex
  useEffect(() => {
    const current = activeGroup === "pin" ? pin : confirmPin;
    const nextIndex = current.findIndex((d) => d === "");
    setActiveIndex(nextIndex !== -1 ? nextIndex : pinLength - 1);
  }, [activeGroup, pin, confirmPin]);

  // Trigger validation for groupMode "AB"
  useEffect(() => {
    if (groupMode === "AB" && !confirmPin.includes("")) {
      validatePins();
    }
  }, [confirmPin]);

  // Handle keypad input
  const handleKeypadInput = (val) => {
    const isConfirm = activeGroup === "confirm" && groupMode === "AB";
    const current = isConfirm ? [...confirmPin] : [...pin];
    const setter = isConfirm ? setConfirmPin : setPin;

    const nextIndex = current.findIndex((d) => d === "");
    if (nextIndex === -1) return;

    current[nextIndex] = val;
    setter(current);
    setActiveIndex(nextIndex);
    clearMessages();

    if (groupMode === "A" && nextIndex === pinLength - 1) {
      onSingleComplete?.(current.join(""));
    }

    if (groupMode === "AB" && !isConfirm && nextIndex === pinLength - 1) {
      setActiveGroup("confirm");
      setActiveIndex(0);
    }
  };

  // Handle delete
  const handleDelete = () => {
    const isConfirm = activeGroup === "confirm" && groupMode === "AB";
    const current = isConfirm ? [...confirmPin] : [...pin];
    const setter = isConfirm ? setConfirmPin : setPin;

    let targetIndex = activeIndex;
    while (targetIndex > 0 && current[targetIndex] === "") {
      targetIndex--;
    }

    current[targetIndex] = "";
    setter(current);
    setActiveIndex(targetIndex);
    clearMessages();

    if (
      groupMode === "AB" &&
      isConfirm &&
      targetIndex === 0 &&
      current[0] === ""
    ) {
      const lastPinIndex = pin.findLastIndex((d) => d !== "");
      if (lastPinIndex !== -1) {
        const updatedPin = [...pin];
        updatedPin[lastPinIndex] = "";
        setPin(updatedPin);
        setActiveGroup("pin");
        setActiveIndex(lastPinIndex);
      }
    }
  };

  // Validate entered pins
  const validatePins = () => {
    if (!pin.includes("") && !confirmPin.includes("")) {
      if (pin.join("") === confirmPin.join("")) {
        const finalPin = pin.join("");

        if (validationType === "paymentPin") {
          if (new Set(pin).size === 1) {
            setErrorMessage("PIN contains repeated numbers");
            return;
          }
          if (isSequential(finalPin)) {
            setErrorMessage("PIN contains consecutive numbers");
            return;
          }
        } else {
          if (new Set(pin).size === 1) {
            setErrorMessage("Passcode contains repeated numbers");
            return;
          }
        }

        setSuccessMessage(successText);
        onSingleComplete?.(finalPin);
        keypadRef.current?.hide();
      } else {
        setErrorMessage("The passcodes do not match, please try again.");
      }
    }
  };

  // Check if digits are sequential
  const isSequential = (pinString) => {
    const digits = pinString.split("").map(Number);
    let asc = true;
    let desc = true;
    for (let i = 1; i < digits.length; i++) {
      if (digits[i] !== digits[i - 1] + 1) asc = false;
      if (digits[i] !== digits[i - 1] - 1) desc = false;
    }
    return asc || desc;
  };

  const clearMessages = () => {
    setErrorMessage("");
    setSuccessMessage("");
  };

  const resetHandler = () => {
    setPin(Array(pinLength).fill(""));
    setConfirmPin(Array(pinLength).fill(""));
    setActiveGroup("pin");
    setActiveIndex(0);
    setErrorMessage("");
    setSuccessMessage("");
  };

  return {
    pin,
    confirmPin,
    activeGroup,
    activeIndex,
    keypadRef,
    handleKeypadInput,
    handleDelete,
    setActiveGroup,
    setActiveIndex,
    isPasscodeMatched,
    errorMessage,
    successMessage,
    pinLength,
    resetHandler,
  };
};
