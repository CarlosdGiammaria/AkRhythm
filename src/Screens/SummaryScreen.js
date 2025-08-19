import React, { useEffect, useState } from "react";
import { View, StyleSheet, FlatList, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Text, Button } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialIcons } from "@expo/vector-icons";
import generatePDF from "../utils/pdfGenerator";
import exportCSV from "../utils/csvExporter";

export default function SummaryScreen() {
  const [data, setData] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  // 🔹 Cargar datos y asignar id si no tiene
  const loadData = async () => {
    const stored = await AsyncStorage.getItem("periodData");
    if (stored) {
      const parsed = JSON.parse(stored);
      const dataWithId = parsed.map((item, index) => ({
        id: item.id?.toString() ?? index.toString(),
        ...item,
      }));
      setData(dataWithId);
    }
  };

  // 🔹 Confirmación antes de eliminar
  const confirmDelete = (id) => {
    Alert.alert(
      "Eliminar registro",
      "¿Estás seguro de que deseas eliminar este registro?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Eliminar", style: "destructive", onPress: () => deleteItem(id) },
      ]
    );
  };

  // 🔹 Eliminar item y actualizar AsyncStorage
  const deleteItem = async (id) => {
    const updatedData = data.filter(item => item.id !== id);
    setData([...updatedData]); // fuerza re-render
    await AsyncStorage.setItem("periodData", JSON.stringify(updatedData));
  };

  // 🔹 Render de cada item
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {/* Botón eliminar */}
      <TouchableOpacity
        style={styles.deleteIcon}
        onPress={() => confirmDelete(item.id)}
      >
        <MaterialIcons name="delete" size={24} color="#6850a4" />
      </TouchableOpacity>

      <Text>📅 {item.date}</Text>
      <Text>Flujo(s): {item.flujo}</Text>
      <Text>Síntoma(s): {item.sintomas}</Text>

      <View style={styles.notesContainer}>
        <ScrollView showsVerticalScrollIndicator={true}>
          <Text>Nota(s): {item.notas}</Text>
        </ScrollView>
      </View>

      <Text>Pastilla(s): {item.pastillas ? "Sí" : "No"}</Text>
      <Text>Relación Sexual: {item.relaciones ? "Sí" : "No"}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Lista de registros */}
      <FlatList
        style={styles.list}
        data={data}
        keyExtractor={(item, index) => item.id ?? index.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 20 }}
      />

      {/* Botones fijos */}
      <View style={styles.footer}>
        <Button
          mode="contained"
          style={styles.button}
          onPress={() => generatePDF(data)}
        >
          Exportar a PDF
        </Button>
        <Button
          mode="outlined"
          style={styles.button}
          onPress={() => exportCSV(data)}
        >
          Exportar a CSV
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  list: { flex: 1 },
  card: {
    padding: 15,
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    marginBottom: 10,
    position: "relative",
  },
  deleteIcon: { position: "absolute", top: 10, right: 10 },
  notesContainer: {
    height: 100,
    marginVertical: 5,
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 5,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
    paddingBottom: 60,
  },
  button: {
    flex: 1,
    marginHorizontal: 5
  },
});
