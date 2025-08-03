import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Dimensions,
} from "react-native";
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";
import { db } from "../services/firebase";
import NewItemModal from "../components/NewItemModal";
import { shelfLifeData } from "../utils/shelfLifeData";

const { width } = Dimensions.get("window");

type PantryItem = {
  id: string;
  name: string;
  expiresAt?: string;
};

export default function HomeScreen() {
  const [items, setItems] = useState<PantryItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newItem, setNewItem] = useState("");
  const [triggerShelfPrompt, setTriggerShelfPrompt] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "pantry"), (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        name: doc.data().name,
        expiresAt: doc.data().expiresAt,
      }));
      setItems(data);
    });
    return unsub;
  }, []);

  const checkIfItemExists = async (name: string) => {
    const metaRef = doc(db, "itemsMeta", name.toLowerCase());
    const snap = await getDoc(metaRef);
    return snap.exists();
  };

  const addItemToFirestore = async (
    name: string,
    expiresAt: string,
    container: string,
    image: string
  ) => {
    try {
      await addDoc(collection(db, "pantry"), {
        name,
        expiresAt,
        image,
        container,
        addedAt: new Date().toISOString(),
      });

      const metaRef = doc(db, "itemsMeta", name.toLowerCase());
      const exists = await getDoc(metaRef);
      if (!exists.exists()) {
        await setDoc(metaRef, {
          name: name.toLowerCase(),
          shelfLife: expiresAt,
          container,
          image,
        });
      }
    } catch (err) {
      Alert.alert("Error", "Failed to add item.");
    }
  };

  const handleAddNew = async () => {
    const trimmed = newItem.trim().toLowerCase();
    if (!trimmed) return;

    const exists = await checkIfItemExists(trimmed);
    if (exists) {
      const shelfLife = shelfLifeData[trimmed]?.unopened || "1 year";
      const expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + 6);
      await addItemToFirestore(
        trimmed,
        expiresAt.toISOString(),
        "default",
        `assets/items/${trimmed}.jpg`
      );
      setModalVisible(false);
      setNewItem("");
    } else {
      setModalVisible(false);
      setTriggerShelfPrompt(true);
    }
  };

  const handleShelfLifeConfirm = async (
    container: string,
    shelfLife: string,
    image: string
  ) => {
    const name = newItem.trim().toLowerCase();
    const today = new Date();
    let expiresAt = new Date(today);

    if (shelfLife.includes("month")) {
      const months = parseInt(shelfLife);
      expiresAt.setMonth(today.getMonth() + (months || 1));
    } else if (shelfLife.includes("day")) {
      const days = parseInt(shelfLife);
      expiresAt.setDate(today.getDate() + (days || 3));
    } else {
      expiresAt.setFullYear(today.getFullYear() + 1);
    }

    await addItemToFirestore(name, expiresAt.toISOString(), container, image);

    setNewItem("");
    setTriggerShelfPrompt(false);
  };

  const handleCancel = () => {
    setModalVisible(false);
    setTriggerShelfPrompt(false);
    setNewItem("");
  };

  const deleteItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, "pantry", id));
    } catch (err) {
      Alert.alert("Error", "Couldn't delete item.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Pantry</Text>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => (
          <View style={styles.itemCard}>
            <Text style={styles.itemText}>{item.name}</Text>
            <TouchableOpacity onPress={() => deleteItem(item.id)}>
              <Text style={styles.deleteText}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          setModalVisible(true);
          setNewItem("");
        }}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Item</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Rice"
              value={newItem}
              onChangeText={setNewItem}
            />
            <TouchableOpacity style={styles.modalButton} onPress={handleAddNew}>
              <Text style={styles.modalButtonText}>Next</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleCancel}>
              <Text style={{ marginTop: 16, color: "#888" }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <NewItemModal
        visible={triggerShelfPrompt && newItem.length > 0}
        itemName={newItem}
        onClose={handleCancel}
        onConfirm={handleShelfLifeConfirm}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9fb",
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  header: {
    fontSize: 28,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 24,
  },
  itemCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 1,
  },
  itemText: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  deleteText: {
    fontSize: 18,
    color: "#e11d48",
  },
  fab: {
    position: "absolute",
    right: 24,
    bottom: 40,
    backgroundColor: "#4f46e5",
    borderRadius: 30,
    width: 56,
    height: 56,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 5,
  },
  fabText: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "#00000088",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: width * 0.8,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 20,
    marginBottom: 12,
    fontFamily: "Inter_600SemiBold",
  },
  input: {
    width: "100%",
    height: 44,
    backgroundColor: "#f1f1f1",
    borderRadius: 10,
    paddingHorizontal: 12,
    fontFamily: "Inter_400Regular",
    marginBottom: 16,
  },
  modalButton: {
    backgroundColor: "#4f46e5",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  modalButtonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
