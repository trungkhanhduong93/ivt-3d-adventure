import "./dao/index.js";
import "./man-hinh/index.js";
import "./tram/index.js";
import "./quai/tren-dao.js";
import "./quai/pet.js";

if (new URLSearchParams(location.search).get("thu") === "1") {
  import("./thu.js");
}
