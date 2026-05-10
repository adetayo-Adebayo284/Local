import React, { useRef } from "react";
import { SafeLayout } from "../../components/safelayout/SafeLayout";
import ThemedCard from "../../components/themedui/ThemedCard";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import CustomInput from "../../components/input/components/CustomInput";
const CardScreen = () => {
  const sessionModalRef = useRef();

  return (
    <SafeLayout>
      <ThemedCard>
        <CustomInput
          length={4}
          visible={false} // mask the digits (show CircleIc instead)
          onChange={(pin) => console.log("pin:", pin)}
          onComplete={(pin) => console.log("complete:", pin)}
          autoFocus={true}
        />
      </ThemedCard>
    </SafeLayout>
  );
};

export default CardScreen;
