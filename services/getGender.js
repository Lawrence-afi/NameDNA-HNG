import axios from "axios";

const getGender = async (name) => {
  try {
    let { data } = await axios.get(`https://api.genderize.io?name=${name}`);
    console.log(name);
    return data;
  } catch (error) {
    throw new Error("Genderize API failed");
  }
};

export default getGender;
