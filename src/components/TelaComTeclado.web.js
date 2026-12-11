import { ScrollView } from "react-native";

export default function TelaComTeclado(props) {
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      {...props}
    />
  );
}
