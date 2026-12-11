import {
  KeyboardAwareScrollView,
} from "react-native-keyboard-controller";

export default function TelaComTeclado(props) {
  return (
    <KeyboardAwareScrollView
      bottomOffset={24}
      keyboardShouldPersistTaps="handled"
      {...props}
    />
  );
}
