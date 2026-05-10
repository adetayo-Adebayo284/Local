import React from "react";
import OtpCounter from "../../otp/OtpCounter";
import PasscodeError from "../../passwordsInput/PasscodeError";
import Spacer from "../../themedui/Spacer";

export default function OtpAndError({
  showOtp,
  onResend,
  shouldStart,
  errorVisible,
  errorMessage,
  errorBackgroundColor,
  errorTextColor,
}) {
  return (
    <>
      {showOtp && (
        <>
          <OtpCounter
            visible
            initialSeconds={60}
            shouldStart={shouldStart}
            onResend={onResend}
            showResendButton={!shouldStart}
          />
          <Spacer height={5} />
        </>
      )}

      {errorVisible && (
        <PasscodeError
          visible
          message={errorMessage}
          backgroundColor={errorBackgroundColor}
          textColor={errorTextColor}
          containerStyle={{ marginTop: 3 }}
        />
      )}
    </>
  );
}
