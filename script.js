const API_KEY = "5pJ8HyFfhnibxGBgmJUVSAKtKpo4JkvVB1BcxQpH";

const searchInput = document.getElementById("search");
const button = document.getElementById("btn");
const container = document.getElementById("container");

async function fetchExercises(query) {
  container.innerHTML = "Loading...";

  try {
    const res = await fetch(
      `https://api.api-ninjas.com/v1/exercises?name=${query}`,
      {
        headers: {
          "X-Api-Key": API_KEY,
        },
      }
    );

    const data = await res.json();

    displayExercises(data);
  } catch (error) {
    container.innerHTML = "Error loading data";
    console.log(error);
  }
}

function displayExercises(data) {
  container.innerHTML = "";

  data.forEach((item) => {
    const card = document.createElement("div");
    card.classList.add("card");

    card.innerHTML = `
      <h3>${item.name}</h3>
      <p><b>Muscle:</b> ${item.muscle}</p>
      <p><b>Difficulty:</b> ${item.difficulty}</p>
      <p><b>Type:</b> ${item.type}</p>
    `;

    container.appendChild(card);
  });
}

button.addEventListener("click", () => {
  fetchExercises(searchInput.value);
});

// default load
fetchExercises("push-up");