import React, { useState } from "react";
import axios from "axios";
import "../style/StatusModal.css"; // Assuming you have a CSS file for styling the modal

const StatusModal = ({ student, onClose }) => {
  const [statuses, setStatuses] = useState({
    defteriDuzensiz: false,
    gecikti: false,
    derseGelmedi: false
  });

  const handleChange = (e) => {
    const { name, checked } = e.target;
    setStatuses((prev) => ({ ...prev, [name]: checked }));
  };

  const handleSave = async () => {
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

    try {
      await axios.post(
        "http://localhost:5000/api/status",
        {
          studentId: student._id,
          date: today,
          ...statuses
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      alert("Status kaydedildi ✅");
      onClose();
    } catch (err) {
      console.error("Status kaydedilemedi ❌", err);
      alert("Kaydederken hata oluştu");
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>{student.firstName} {student.lastName}</h3>
        <label>
          <input
            type="checkbox"
            name="defteriDuzensiz"
            checked={statuses.defteriDuzensiz}
            onChange={handleChange}
          />
          Defteri Düzensiz
        </label>
        <label>
          <input
            type="checkbox"
            name="gecikti"
            checked={statuses.gecikti}
            onChange={handleChange}
          />
          Geçikti
        </label>
        <label>
          <input
            type="checkbox"
            name="derseGelmedi"
            checked={statuses.derseGelmedi}
            onChange={handleChange}
          />
          Derse Gelmedi
        </label>

        <div className="modal-actions">
          <button onClick={handleSave}>Kaydet</button>
          <button onClick={onClose}>İptal</button>
        </div>
      </div>
    </div>
  );
};

export default StatusModal;
