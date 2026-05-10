import React from "react";
import ForgotLink from "../../forgotlink/ForgotLink";
import PasscodeError from "../PasscodeError";
import OtpCounter from "../../otp/OtpCounter";
import { transactionStatusColors } from "../../../screens/transactions/utils/TransactionHistoryUtils";
import { TransactionStatus } from "../../../screens/transactions/constants/TransactionEnums";

export default function PasscodeFooter({
  onForgotPress,
  showForgotLink,
  errorMessage,
  successMessage,
  onResendPress,
  shouldStartCounter,
  showResend,
  showOtpCounter,
  styles,
  otpSeconds = 60,          
}) {
  return (
    <>
      {showOtpCounter && (
        <OtpCounter
          onResend={onResendPress}
            initialSeconds={otpSeconds} 
          shouldStart={shouldStartCounter}
          showResendButton={showResend}
          visible={true}
        />
      )}

    {/*   <Spacer height={10} /> */}
      <ForgotLink onPress={onForgotPress} visible={showForgotLink} />

      <PasscodeError
        visible={!!errorMessage || !!successMessage}
        message={errorMessage || successMessage}
        backgroundColor={
          successMessage
            ? transactionStatusColors[TransactionStatus.SUCCESS].bg
            : transactionStatusColors[TransactionStatus.FAILED].bg
        }
        textColor={
          successMessage
            ? transactionStatusColors[TransactionStatus.SUCCESS].text
            : transactionStatusColors[TransactionStatus.FAILED].text
        }
      />
    </>
  );
}
