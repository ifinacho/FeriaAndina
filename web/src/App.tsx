import { Provider } from "react-redux";
import { Catalogo } from "./features/catalogo/Catalogo";
import { store } from "./app/store";
import styles from "./App.module.css";

function App() {
  return (
    <Provider store={store}>
      <main className={styles.aplicacion}>
        <Catalogo cooperativaId={1} />
      </main>
    </Provider>
  );
}

export default App;
