
import axios from "axios";
function App() {

 async function gettodoitems  () {
    const  Response = await axios.get("http://localhost:3000/todo");

    console.log (Response.data);
  }
  gettodoitems();

  return (
    <>
      <h1>API calls</h1>
    </>
  );
}

export default App;