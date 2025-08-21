import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Text, Button, Divider } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialIcons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { EventBus } from "../utils/EventBus";

import generatePDF from "../utils/pdfGenerator";
import exportCSV from "../utils/csvExporter";

export default function SummaryScreen() {
  const [data, setData] = useState([]);
  const navigation = useNavigation();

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
      "¿Seguro que deseas eliminar este registro?",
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
    EventBus.emit("dataUpdated");
  };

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
        <View style={styles.cardHeader}>
          <Text style={styles.date}>📅 {item.date}</Text>
          <TouchableOpacity
            onPress={() => confirmDelete(item.id)}
            style={styles.deleteButton}
          >
            <MaterialIcons name="delete" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {item.inicioPeriodo && (
          <Text style={styles.highlight}>
            🚨 Inicio del periodo{" "}
            {item.reglaNum ? `(Regla #${item.reglaNum} del mes)` : ""}
          </Text>
        )}
        {item.finPeriodo && <Text style={styles.highlight}>✅ Fin del periodo</Text>}
        {duracion && (
          <Text style={styles.regular}>⏳ Duración: {duracion} días</Text>
        )}

        <Divider style={{ marginVertical: 6 }} />

        <Text style={styles.regular}>🌊 Flujo: {item.flujo || "—"}</Text>
        <Text style={styles.regular}>🤕 Síntomas: {item.sintomas || "—"}</Text>
        {item.flujoPosterior ? (
          <Text style={styles.regular}>💧 Flujo posterior: {item.flujoPosterior}</Text>
        ) : null}
        {item.olorRaro ? (
          <Text style={styles.regular}>👃 Olor raro: {item.olorRaro}</Text>
        ) : null}
        <Text style={styles.regular}>🤢 Náuseas: {item.nauseas ? "Sí" : "No"}</Text>
        {item.inicioPastillas && (
          <Text style={styles.regular}>🚀 Inicio de pastillas</Text>
        )}

        <Divider style={{ marginVertical: 6 }} />

        <Text style={styles.notesLabel}>📝 Notas</Text>
        <View style={styles.notesContainer}>
          <Text style={item.notas ? styles.notesText : styles.notesEmpty}>
            {item.notas || "Sin notas registradas"}
          </Text>
        </View>

        <Divider style={{ marginVertical: 6 }} />

        <Text style={styles.regular}>
          💊 Pastillas: {item.pastillas ? "Sí" : "No"}
        </Text>
        <Text style={styles.regular}>
          ❤️ Relación Sexual: {item.relaciones ? "Sí" : "No"}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back-ios-new" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.Title}>Resumen</Text>
      </View>

      <FlatList
        style={styles.list}
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 15 }}
      />

      <View style={styles.footer}>
        <Button
          mode="contained"
          style={styles.buttonPrimary}
          labelStyle={{ fontFamily: "Poppins_600SemiBold" }}
          onPress={() => generatePDF(data)}
        >
          Exportar a PDF
        </Button>
        <Button
          mode="outlined"
          style={styles.buttonSecondary}
          labelStyle={{ fontFamily: "Poppins_600SemiBold" }}
          onPress={() => exportCSV(data)}
        >
          Exportar a CSV
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2e335a",
  },
  headerContainer: {
    marginTop: 40,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    paddingHorizontal: 15,
  },
  Title: {
    flex: 1,
    textAlign: "center",
    fontSize: 24,
    fontFamily: "Poppins_600SemiBold",
    color: "white",
    marginRight: 24,
  },
  list: { flex: 1 },
  card: {
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  date: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
    color: "#333",
  },
  highlight: {
    fontFamily: "Poppins_600SemiBold",
    color: "#6850a4",
    marginBottom: 3,
  },
  regular: {
    fontFamily: "Poppins_400Regular",
    fontSize: 15,
    color: "#333",
  },
  notesLabel: {
    fontFamily: "Poppins_600SemiBold",
    marginBottom: 3,
    fontSize: 15,
  },
  notesContainer: {
    minHeight: 60,
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
    padding: 8,
  },
  notesText: {
    fontFamily: "Poppins_400Regular",
    color: "#333",
  },
  notesEmpty: {
    fontFamily: "Poppins_400Regular",
    color: "#aaa",
    fontStyle: "italic",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 15,
    borderTopWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fff",
    paddingBottom: 40,
  },
  buttonPrimary: {
    borderRadius: 25,
    flex: 1,
    marginHorizontal: 5,
  },
  buttonSecondary: {
    borderRadius: 25,
    flex: 1,
    marginHorizontal: 5,
  },
  deleteButton: {
    backgroundColor: "#d9534f",
    padding: 6,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
});
