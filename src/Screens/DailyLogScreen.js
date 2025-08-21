import { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { TextInput, Checkbox, Text, Appbar } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { EventBus } from "../utils/EventBus";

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
      id: `entry-${date}`,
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
    EventBus.emit("dataUpdated");

    // ✅ Limpiar inputs después de guardar
    setSintomas("");
    setFlujo("");
    setNotas("");
    setPastillas(false);
    setRelaciones(false);
    setInicioPeriodo(false);
    setFinPeriodo(false);
    setFlujoPosterior("");
    setOlorRaro("");
    setNauseas(false);
    setInicioPastillas(false);

    // ✅ Vuelve atrás después de limpiar
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1 }}
    >
      {/* ✅ Barra superior personalizada */}
      <Appbar.Header style={{ backgroundColor: "#2e335a" }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} color="white" />
        <Appbar.Content
          title={`🌸 Registro ${date}`}
          titleStyle={{ color: "white", fontFamily: "Poppins_600SemiBold" }}
        />
        <Appbar.Action icon="content-save" color="white" onPress={saveData} />
      </Appbar.Header>

      <ScrollView style={styles.container}>
        <TextInput
          label="🌸 Síntomas"
          value={sintomas}
          onChangeText={setSintomas}
          style={styles.input}
          mode="outlined"
          theme={{ fonts: { regular: { fontFamily: "Poppins_400Regular" } } }}
        />
        <TextInput
          label="💧 Flujo (abundante, moderado, manchas)"
          value={flujo}
          onChangeText={setFlujo}
          style={styles.input}
          mode="outlined"
          theme={{ fonts: { regular: { fontFamily: "Poppins_400Regular" } } }}
        />
        <TextInput
          label="📝 Notas"
          value={notas}
          onChangeText={setNotas}
          style={styles.input}
          mode="outlined"
          multiline
          theme={{ fonts: { regular: { fontFamily: "Poppins_400Regular" } } }}
        />

        {/* ✅ Checkboxes con fuente */}
        <View style={styles.checkboxRow}>
          <Checkbox
            status={inicioPeriodo ? "checked" : "unchecked"}
            onPress={() => {
              setInicioPeriodo(!inicioPeriodo);
              if (!inicioPeriodo) setFinPeriodo(false);
            }}
            color="#ec407a"
          />
          <Text style={styles.checkboxText}>🌺 Inicio del periodo</Text>
        </View>

        <View style={styles.checkboxRow}>
          <Checkbox
            status={finPeriodo ? "checked" : "unchecked"}
            onPress={() => {
              setFinPeriodo(!finPeriodo);
              if (!finPeriodo) setInicioPeriodo(false);
            }}
            color="#ab47bc"
          />
          <Text style={styles.checkboxText}>🌙 Fin del periodo</Text>
        </View>

        <View style={styles.checkboxRow}>
          <Checkbox
            status={pastillas ? "checked" : "unchecked"}
            onPress={() => setPastillas(!pastillas)}
            color="#29b6f6"
          />
          <Text style={styles.checkboxText}>💊 Tomé pastilla</Text>
        </View>

        <View style={styles.checkboxRow}>
          <Checkbox
            status={inicioPastillas ? "checked" : "unchecked"}
            onPress={() => setInicioPastillas(!inicioPastillas)}
            color="#ff7043"
          />
          <Text style={styles.checkboxText}>🚀 Inicio de pastillas</Text>
        </View>

        <View style={styles.checkboxRow}>
          <Checkbox
            status={relaciones ? "checked" : "unchecked"}
            onPress={() => setRelaciones(!relaciones)}
            color="#f06292"
          />
          <Text style={styles.checkboxText}>💖 Tuve relaciones</Text>
        </View>

        <View style={styles.checkboxRow}>
          <Checkbox
            status={nauseas ? "checked" : "unchecked"}
            onPress={() => setNauseas(!nauseas)}
            color="#ffb74d"
          />
          <Text style={styles.checkboxText}>🤢 Náuseas</Text>
        </View>

        {/* ✅ Campos extra */}
        <View style={styles.containerInfe}>
          <TextInput
            label="🌼 Flujo posterior al periodo"
            value={flujoPosterior}
            onChangeText={setFlujoPosterior}
            style={styles.input}
            mode="outlined"
            theme={{ fonts: { regular: { fontFamily: "Poppins_400Regular" } } }}
          />
          <TextInput
            label="🌸 Olor raro (antes o después)"
            value={olorRaro}
            onChangeText={setOlorRaro}
            style={styles.input}
            mode="outlined"
            theme={{ fonts: { regular: { fontFamily: "Poppins_400Regular" } } }}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  input: {
    marginBottom: 15,
    backgroundColor: "white",
    borderRadius: 12,
    fontFamily: "Poppins_400Regular",
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  checkboxText: {
    fontFamily: "Poppins_400Regular",
    fontSize: 16,
  },
  containerInfe: {
    marginBottom: 50,
  },
});
