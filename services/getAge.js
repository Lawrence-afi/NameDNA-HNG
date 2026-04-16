import axios from "axios";

const getAge = async (name) => {
  try {
    let { data } = await axios.get(`https://api.agify.io?name=${name}`);
    console.log(name);
    return data;
  } catch (error) {
    throw new Error("Agify API failed");
  }
};

export default getAge;
