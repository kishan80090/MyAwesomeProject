import React, { useState } from "react";
import axios from "axios";
import { ScrollView, Text, Button } from "react-native";
function Calls() {
  const [question, setQuestion] = useState('');
  const show = () => {
    const baseURL = 'https://kishan80090.github.io/html/Call.json';
    axios.get(baseURL)
      .then((response) => {
        setQuestion(response.data);
      })
      .catch(error => {
        console.log("Error", error.message);
      });
  };
  return (
    <ScrollView style={{ padding: 20 }}>
      <Button title="Submit" onPress={show} />
       
      {question && (
        
        <Text style={{ marginTop: 20, fontFamily: "monospace" }}>
        {JSON.stringify(question, null, 2)}
        </Text>
      )}
    </ScrollView>
  );
}
export default Calls;
