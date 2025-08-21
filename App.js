import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, ScrollView, TouchableOpacity }
   from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
export default function App() {
  const [inputCity, setInputCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [retrievedData, setRetrievedData] = useState(null);
  const [storageList, setStorageList] = useState([]);
  const handleSearch = async () => {
    const cityName = inputCity.trim();
    const baseURL = `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=4a1f8a61b74546825af1e0be106e797b&units=metric`;
    try {
      const response = await axios.get(baseURL);
      setWeather(response.data);
      showWeather(cityName);
    } catch (error) {
      console.error("Error fetching weather:", error);
      setWeather(null);
    }
  };
  const showWeather = async (cityName) => {
    try {
      const savedData = await AsyncStorage.getItem(cityName.toLowerCase().trim());
      if (!savedData) {
        setRetrievedData(null);
        return;
      }
      setRetrievedData(JSON.parse(savedData));
    } catch (e) {
      console.error("Error retrieving data:", e);
    }
  };
  const storeData = async () => {
    if (!weather) {
      alert("Please fetch weather first using 'Get Weather'");
      return;
    }
    const cityName = inputCity.trim().toLowerCase();
    if (cityName) {
      await AsyncStorage.setItem(cityName, JSON.stringify(weather));
      alert("Data stored successfully in AsyncStorage.");
    } else {
      alert("City name is empty.");
    }
  };
  const retrieveData = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const items = await AsyncStorage.multiGet(keys);

      const tempList = items
        .map(([key, raw]) => {
          try {
            const parsed = JSON.parse(raw);
            return {
              key: key,
              name: parsed.name,
              temp: parsed.main.temp,
              desc: parsed.weather[0].description,
              humidity: parsed.main.humidity,
              wind: parsed.wind.speed,
            };
          } catch {
            return null;
          }
        })
        .filter(Boolean);

      setStorageList(tempList);
    } catch (e) {
      console.error("Error retrieving all data:", e);
    }
  };

  const deleteItem = async (key) => {
    await AsyncStorage.removeItem(key);
    retrieveData();
  };

  const clearAllStorage = async () => {
    await AsyncStorage.clear();
    setStorageList([]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>☁ CHECK WEATHER ☁</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter city name"
        value={inputCity}
        onChangeText={setInputCity}
      />

      <View style={styles.buttonRow}>
        <Button title="Get Weather" onPress={handleSearch} />
        <Button title="Store Data" onPress={storeData} disabled={!weather} />
      </View>

      <View style={styles.buttonRow}>
        <Button title="Retrieve Data" onPress={retrieveData} />
        <Button title="Clear All" color="red" onPress={clearAllStorage} />
      </View>

      {weather && (
        <View style={styles.card}>
          <Text style={styles.city}>☆ {weather.name} ☆</Text>
          <Text>🌡 Temp: {weather.main.temp}°C</Text>
          <Text>☁ Weather: {weather.weather[0].main}</Text>
          <Text>📋 Description: {weather.weather[0].description}</Text>
          <Text>💧 Humidity: {weather.main.humidity}%</Text>
          <Text>💨 Wind: {weather.wind.speed} m/s</Text>
        </View>
      )}

      {retrievedData && (
        <View style={styles.card}>
          <Text>📦 Data from Storage:</Text>
          <Text>City: {retrievedData.name}</Text>
          <Text>Weather: {retrievedData.weather[0].description}</Text>
          <Text>Humidity: {retrievedData.main.humidity}%</Text>
        </View>
      )}

      {storageList.length > 0 && (
        <View style={styles.card}>
          <Text>📂 Stored Cities:</Text>
          {storageList.map((item, index) => (
            <View key={index} style={styles.storageItem}>
              <Text>City: {item.name}</Text>
              <Text>Temp: {item.temp}°C</Text>
              <Text>Description: {item.desc}</Text>
              <Text>Humidity: {item.humidity}%</Text>
              <Text>Wind: {item.wind} m/s</Text>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => deleteItem(item.key)}
              >
                <Text style={{ color: "white" }}>Delete</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#e3f2fd",
  },
  heading: {
    fontSize: 24,
    marginBottom: 20,
    fontWeight: "bold",
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "gray",
    width: "80%",
    padding: 10,
    margin: 10,
    borderRadius: 5,
    backgroundColor: "white",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 5,
    width: "80%",
  },
  card: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "white",
    borderRadius: 8,
    width: "90%",
    elevation: 2,
  },
  city: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  storageItem: {
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    marginTop: 10,
    paddingTop: 10,
  },
  deleteBtn: {
    backgroundColor: "red",
    padding: 5,
    marginTop: 5,
    borderRadius: 5,
    alignItems: "center",
  },
});
