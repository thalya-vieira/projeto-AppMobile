import {
  KeyboardProvider,
} from "react-native-keyboard-controller";

export default function ControleTeclado({ children }) {
  return (
    <KeyboardProvider>
      {children}
    </KeyboardProvider>
  );
}
