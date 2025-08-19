import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Text, Button } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialIcons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import generatePDF from "../utils/pdfGenerator";
import exportCSV from "../utils/csvExporter";

export default function SummaryScreen() {
  const [data, setData] = useState([]);

  // ✅ Recalcular cada vez que la pantalla vuelve al foco
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const stored = await AsyncStorage.getItem("periodData");
    if (stored) {
      const parsed = JSON.parse(stored);

      const sorted = parsed.sort((a, b) => new Date(a.date) - new Date(b.date));

      const dataWithId = sorted.map((item, index) => ({
        id: item.id?.toString() ?? index.toString(),
        ...item,
      }));

      const dataConReglas = asignarNumeroDeReglaPorMes(dataWithId);
      setData(dataConReglas);
    }
  };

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

  const deleteItem = async (id) => {
    const updatedData = data.filter((item) => item.id !== id);
    const sortedData = updatedData.sort((a, b) => new Date(a.date) - new Date(b.date));
    const dataConReglas = asignarNumeroDeReglaPorMes(sortedData);
    setData([...dataConReglas]);
    await AsyncStorage.setItem("periodData", JSON.stringify(dataConReglas));
  };

  // 🔹 Duración de un periodo: buscar fin más cercano
  const getDuration = (item) => {
    if (!item.inicioPeriodo) return null;
    const startDate = new Date(item.date);
    const nextEnd = data.find(
      (d) => d.finPeriodo && new Date(d.date) >= startDate
    );
    if (nextEnd) {
      const endDate = new Date(nextEnd.date);
      const diffDays =
        Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
    }
    return null;
  };

  // 🔹 Asignar número de regla por mes
  const asignarNumeroDeReglaPorMes = (data) => {
    const result = [...data];
    const reglasPorMes = {};

    result.forEach((item) => {
      if (item.inicioPeriodo) {
        const date = new Date(item.date);
        const key = `${date.getFullYear()}-${date.getMonth()}`;

        if (!reglasPorMes[key]) {
          reglasPorMes[key] = 1;
        } else {
          reglasPorMes[key]++;
        }

        item.reglaNum = reglasPorMes[key];
      }
    });

    return result;
  };

  const renderItem = ({ item }) => {
    const duracion = getDuration(item);

    return (
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => confirmDelete(item.id)}
          hitSlop={{ top: 10, bottom: 10, left: 40, right: 40 }}
        >
          <MaterialIcons name="delete" size={22} color="#fff" />
        </TouchableOpacity>

        <Text>📅 {item.date}</Text>
        {item.inicioPeriodo && (
          <Text>
            🩸 Inicio del periodo{" "}
            {item.reglaNum ? `(Regla #${item.reglaNum} del mes)` : ""}
          </Text>
        )}
        {item.finPeriodo && <Text>✅ Fin del periodo</Text>}
        {duracion && <Text>⏳ Duración: {duracion} días</Text>}

        <Text>Flujo(s): {item.flujo}</Text>
        <Text>Síntoma(s): {item.sintomas}</Text>
        {item.flujoPosterior ? (
          <Text>Flujo posterior: {item.flujoPosterior}</Text>
        ) : null}
        {item.olorRaro ? <Text>Olor raro: {item.olorRaro}</Text> : null}
        <Text>Náuseas: {item.nauseas ? "Sí" : "No"}</Text>
        {item.inicioPastillas && <Text>🚀 Inicio de pastillas</Text>}

        <View style={styles.notesContainer}>
          <ScrollView showsVerticalScrollIndicator={true}>
            <Text>Nota(s): {item.notas}</Text>
          </ScrollView>
        </View>

        <Text>Pastilla(s): {item.pastillas ? "Sí" : "No"}</Text>
        <Text>Relación Sexual: {item.relaciones ? "Sí" : "No"}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        style={styles.list}
        data={data}
        keyExtractor={(item, index) => item.id ?? index.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 20 }}
      />

      <View style={styles.footer}>
        <Button mode="contained" style={styles.button} onPress={() => generatePDF(data)}>
          Exportar a PDF
        </Button>
        <Button mode="outlined" style={styles.button} onPress={() => exportCSV(data)}>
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
  deleteButton: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#6850a4",
    padding: 8,
    borderRadius: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 2,
  },
});
