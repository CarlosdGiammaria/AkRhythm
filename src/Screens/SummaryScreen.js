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

import generatePDF from "../utils/pdfGenerator";
import exportCSV from "../utils/csvExporter";

export default function SummaryScreen() {
  const [data, setData] = useState([]);
  const navigation = useNavigation(); // 👈 así accedemos a navigation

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
        {duracion && <Text>⏳ Duración: {duracion} días</Text>}

        <Divider style={{ marginVertical: 6 }} />

        <Text>🌊 Flujo: {item.flujo || "—"}</Text>
        <Text>🤕 Síntomas: {item.sintomas || "—"}</Text>
        {item.flujoPosterior ? (
          <Text>💧 Flujo posterior: {item.flujoPosterior}</Text>
        ) : null}
        {item.olorRaro ? <Text>👃 Olor raro: {item.olorRaro}</Text> : null}
        <Text>🤢 Náuseas: {item.nauseas ? "Sí" : "No"}</Text>
        {item.inicioPastillas && <Text>🚀 Inicio de pastillas</Text>}

        <Divider style={{ marginVertical: 6 }} />

        <Text style={styles.notesLabel}>📝 Notas</Text>
        <View style={styles.notesContainer}>
          <Text style={item.notas ? styles.notesText : styles.notesEmpty}>
            {item.notas || "Sin notas registradas"}
          </Text>
        </View>

        <Divider style={{ marginVertical: 6 }} />

        <Text>💊 Pastillas: {item.pastillas ? "Sí" : "No"}</Text>
        <Text>❤️ Relación Sexual: {item.relaciones ? "Sí" : "No"}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* HEADER PERSONALIZADO 👇 */}
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back-ios-new" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.Title}>Resumen</Text>
      </View>

      <FlatList
        style={styles.list}
        data={data}
        keyExtractor={(item, index) => item.id ?? index.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 15 }}
      />

      <View style={styles.footer}>
        <Button
          mode="contained"
          style={styles.buttonPrimary}
          onPress={() => generatePDF(data)}
        >
          Exportar a PDF
        </Button>
        <Button
          mode="outlined"
          style={styles.buttonSecondary}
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
    backgroundColor: "#fafafa"
  },
  headerContainer: {
    marginTop: 40,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 15,
  },
  Title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 24,
    fontFamily: 'LeagueSpartan_600SemiBold',
    color: '#333',
    marginRight: 24, // para centrar el texto pese al ícono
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
    fontWeight: "600",
    fontSize: 16,
    color: "#333",
  },
  highlight: {
    fontWeight: "600",
    color: "#6850a4",
    marginBottom: 3,
  },
  notesLabel: {
    fontWeight: "600",
    marginBottom: 3,
  },
  notesContainer: {
    minHeight: 60,
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
    padding: 8,
  },
  notesText: { color: "#333" },
  notesEmpty: { color: "#aaa", fontStyle: "italic" },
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
