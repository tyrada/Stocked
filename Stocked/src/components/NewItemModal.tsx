import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";

const { width } = Dimensions.get("window");

type Props = {
  visible: boolean;
  onClose: () => void;
  onAddItem: (item: any) => void;
  suggestedName?: string;
};

export default function NewItemModal({
  visible,
  onClose,
  onAddItem,
  suggestedName = "",
}: Props) {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [decanned, setDecanned] = useState(false);
  const [shelfLife, setShelfLife] = useState("");
  const [dateAdded, setDateAdded] = useState("");
  const [expiration, setExpiration] = useState("");

  useEffect(() => {
    setName(suggestedName);
    setDateAdded(new Date().toISOString().split("T")[0]);
  }, [visible, suggestedName]);

  const handleSubmit = () => {
    const item = {
      name,
      quantity: parseInt(quantity),
      decanned,
      shelfLife,
      dateAdded,
      expiration,
    };
    onAddItem(item);
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setName("");
    setQuantity("1");
    setDecanned(false);
    setShelfLife("");
    setDateAdded(new Date().toISOString().split("T")[0]);
    setExpiration("");
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Add Pantry Item</Text>

          <TextInput
            style={styles.input}
            placeholder="Item name"
            value={name}
            onChangeText={setName}
          />

          <TextInput
            style={styles.input}
            placeholder="Quantity"
            keyboardType="number-pad"
            value={quantity}
            onChangeText={setQuantity}
          />

          <Text style={styles.label}>Has this item been decanned?</Text>
          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleButton, decanned && styles.active]}
              onPress={() => setDecanned(true)}
            >
              <Text style={styles.toggleText}>Yes</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, !decanned && styles.active]}
              onPress={() => setDecanned(false)}
            >
              <Text style={styles.toggleText}>No</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Expected Shelf Life (optional)"
            value={shelfLife}
            onChangeText={setShelfLife}
          />

          <Text style={styles.label}>Date Added (default: today)</Text>
          <TextInput
            style={styles.input}
            value={dateAdded}
            onChangeText={setDateAdded}
          />

          <Text style={styles.label}>Expiration Date (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            value={expiration}
            onChangeText={setExpiration}
          />

          <TouchableOpacity style={styles.button} onPress={handleSubmit}>
            <Text style={styles.buttonText}>Add Item</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancel}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#00000055",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    width: "90%",
    maxWidth: 400,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 24,
    elevation: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 16,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  label: {
    fontWeight: "500",
    marginTop: 8,
    marginBottom: 4,
  },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  toggleButton: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 10,
    marginHorizontal: 4,
    backgroundColor: "#eee",
    alignItems: "center",
  },
  active: {
    backgroundColor: "#4f46e5",
  },
  toggleText: {
    color: "#fff",
    fontWeight: "500",
  },
  button: {
    backgroundColor: "#4f46e5",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
  cancel: {
    color: "#999",
    textAlign: "center",
    marginTop: 12,
  },
});
