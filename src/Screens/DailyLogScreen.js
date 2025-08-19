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

  // ✅ Nuevos campos
  const [inicioPeriodo, setInicioPeriodo] = useState(false);
  const [finPeriodo, setFinPeriodo] = useState(false);
  const [flujoPosterior, setFlujoPosterior] = useState("");
  const [olorRaro, setOlorRaro] = useState("");
  const [nauseas, setNauseas] = useState(false);
  const [inicioPastillas, setInicioPastillas] = useState(false);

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
        setInicioPeriodo(existing.inicioPeriodo || false);
        setFinPeriodo(existing.finPeriodo || false);
        setFlujoPosterior(existing.flujoPosterior || "");
        setOlorRaro(existing.olorRaro || "");
        setNauseas(existing.nauseas || false);
        setInicioPastillas(existing.inicioPastillas || false);
      }
    }
  };

  const saveData = async () => {
    const newEntry = {
      date,
      sintomas,
      flujo,
      notas,
      pastillas,
      relaciones,
      inicioPeriodo,
      finPeriodo,
      flujoPosterior,
      olorRaro,
      nauseas,
      inicioPastillas,
    };

    const stored = await AsyncStorage.getItem("periodData");
    let data = stored ? JSON.parse(stored) : [];

    // Si ya existe la fecha, reemplazar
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

      {/* ✅ Checkboxes */}
      <View style={styles.checkboxRow}>
        <Checkbox status={inicioPeriodo ? "checked" : "unchecked"} onPress={() => {
          setInicioPeriodo(!inicioPeriodo);
          if (!inicioPeriodo) setFinPeriodo(false); // no permitir ambos
        }} />
        <Text>Inicio del periodo</Text>
      </View>

      <View style={styles.checkboxRow}>
        <Checkbox status={finPeriodo ? "checked" : "unchecked"} onPress={() => {
          setFinPeriodo(!finPeriodo);
          if (!finPeriodo) setInicioPeriodo(false);
        }} />
        <Text>Fin del periodo</Text>
      </View>

      <View style={styles.checkboxRow}>
        <Checkbox status={pastillas ? "checked" : "unchecked"} onPress={() => setPastillas(!pastillas)} />
        <Text>Tomé pastilla</Text>
      </View>

      <View style={styles.checkboxRow}>
        <Checkbox status={inicioPastillas ? "checked" : "unchecked"} onPress={() => setInicioPastillas(!inicioPastillas)} />
        <Text>🚀 Inicio de pastillas</Text>
      </View>

      <View style={styles.checkboxRow}>
        <Checkbox status={relaciones ? "checked" : "unchecked"} onPress={() => setRelaciones(!relaciones)} />
        <Text>Tuve relaciones</Text>
      </View>

      <View style={styles.checkboxRow}>
        <Checkbox status={nauseas ? "checked" : "unchecked"} onPress={() => setNauseas(!nauseas)} />
        <Text>Náuseas</Text>
      </View>

      {/* ✅ Campos extra */}
      <TextInput label="Flujo posterior al periodo" value={flujoPosterior} onChangeText={setFlujoPosterior} style={styles.input} />
      <TextInput label="Olor raro (antes o después)" value={olorRaro} onChangeText={setOlorRaro} style={styles.input} />

      <Button mode="contained" onPress={saveData}>Guardar</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 18, marginBottom: 20 },
  input: { marginBottom: 15 },
  checkboxRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
});
