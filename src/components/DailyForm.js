import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function DailyForm({ route, navigation }) {
  const { date } = route.params;
  const [notes, setNotes] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const stored = await AsyncStorage.getItem("periodData");
    if (stored) {
      const data = JSON.parse(stored);
      const existing = data.find((item) => item.date === date);
      if (existing) setNotes(existing.notas);
    }
  };

  const saveData = async () => {
    const stored = await AsyncStorage.getItem("periodData");
    let data = stored ? JSON.parse(stored) : [];
    const index = data.findIndex((item) => item.date === date);

    if (index >= 0) {
      data[index].notas = notes;
    } else {
      data.push({ date, sintomas: "", flujo: "", notas: notes, pastillas: false, relaciones: false });
    }

    await AsyncStorage.setItem("periodData", JSON.stringify(data));
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.dateText}>📅 {date}</Text>
      <TextInput
        style={styles.input}
        placeholder="Escribe tus notas aquí..."
        multiline
        value={notes}
        onChangeText={setNotes}
      />
      <TouchableOpacity style={styles.button} onPress={saveData}>
        <Text style={styles.buttonText}>Guardar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center" },
  dateText: { fontSize: 20, marginBottom: 15, fontWeight: "bold" },
  input: {
    borderWidth: 1, borderColor: "#ccc", borderRadius: 10,
    padding: 15, height: 200, textAlignVertical: "top",
  },
  button: {
    backgroundColor: "#00adf5", padding: 15, marginTop: 20,
    borderRadius: 10, alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
