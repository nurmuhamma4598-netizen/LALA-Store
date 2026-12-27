import "./JavaniStyles.css";
import { LuArrowRight as ArrowRight } from "react-icons/lu";
import { Link } from "react-router-dom";
import { ages, ageLabel } from "./JavaniModel";
export function JavaniAgeSection() {
  return (
    <section className="javani wrap age-section">
      <h1>Выберите возраст</h1>
      <div className="grid gap-4 md:gap-6 md:grid-cols-3">
        {ages.map((age, i) => (
          <Link key={age} className="age-tile" to={"/catalog?age=" + age}>
            <div
              className="age-photo"
              style={{ backgroundPosition: i * 50 + "% 42%" }}
            />
            <div className="age-label">
              <b>{ageLabel(age)}</b>
              <span>
                <ArrowRight size={22} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
