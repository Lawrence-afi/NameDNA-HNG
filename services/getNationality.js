import axios from "axios";

const getNationality = async (name) => {
  try {
    let { data } = await axios.get(`https://api.nationalize.io/?name=${name}`);
    console.log(name);
    return data;
  } catch (error) {
    throw new Error("Nationalize API failed");
  }
};

export default getNationality;
