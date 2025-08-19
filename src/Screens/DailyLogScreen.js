import React, { useState, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { Button, TextInput, Checkbox, Text } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function DailyLogScreen({ route, navigation }) {
  const { date } = route.params;
  const [sintomas, setSintomas] = useState("");
  const [flujo, setFlujo] = useState("");
  const [notas, setNotas] = useState("");
  const [pastillas, setPastillas] = useState(false);
  const [relaciones, setRelaciones] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const stored = await AsyncStorage.getItem("periodData");
    if (stored) {
      const data = JSON.parse(stored);
      const existing = data.find((item) => item.date === date);
      if (existing) {
        setSintomas(existing.sintomas);
        setFlujo(existing.flujo);
        setNotas(existing.notas);
        setPastillas(existing.pastillas);
        setRelaciones(existing.relaciones);
      }
    }
  };

  const saveData = async () => {
    const newEntry = { date, sintomas, flujo, notas, pastillas, relaciones };
    const stored = await AsyncStorage.getItem("periodData");
    let data = stored ? JSON.parse(stored) : [];

    // si ya existe la fecha, reemplazar
    const index = data.findIndex((item) => item.date === date);
    if (index >= 0) {
      data[index] = newEntry;
    } else {
      data.push(newEntry);
    }

    await AsyncStorage.setItem("periodData", JSON.stringify(data));
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Registro del {date}</Text>

      <TextInput label="Síntomas" value={sintomas} onChangeText={setSintomas} style={styles.input} />
      <TextInput label="Flujo (abundante, moderado, manchas)" value={flujo} onChangeText={setFlujo} style={styles.input} />
      <TextInput label="Notas" value={notas} onChangeText={setNotas} style={styles.input} />

      <View style={styles.checkboxRow}>
        <Checkbox status={pastillas ? "checked" : "unchecked"} onPress={() => setPastillas(!pastillas)} />
        <Text>Tomé pastilla</Text>
      </View>

      <View style={styles.checkboxRow}>
        <Checkbox status={relaciones ? "checked" : "unchecked"} onPress={() => setRelaciones(!relaciones)} />
        <Text>Tuve relaciones</Text>
      </View>

      <Button mode="contained" onPress={saveData}>
        Guardar
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 18, marginBottom: 20 },
  input: { marginBottom: 15 },
  checkboxRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
});
