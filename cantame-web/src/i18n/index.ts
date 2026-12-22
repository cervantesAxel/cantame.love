import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import es from "./es.json";

// Spanish is the only language for now. All user-facing copy lives in es.json and is read through t("key"),
// so adding a language means adding a file, not touching components.
void i18n.use(initReactI18next).init({
  resources: { es: { translation: es } },
  lng: "es",
  fallbackLng: "es",
  interpolation: { escapeValue: false },
});

export default i18n;
