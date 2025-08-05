import { useEffect, useState } from "react";
import axios from "axios";
import "../style/GroupCard.css"; // Assuming you have a CSS file for styling the group card

const GroupCard = ({ groupName }) => {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    const fetchStudents = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        console.log("Token yok, giriş yapmalısın");
        return;
      }

      try {
        const response = await axios.get("http://localhost:5000/api/users", {
          headers: { Authorization: `Bearer ${token}` },
        });

        // Grup ismini ve öğrencilerin grup isimlerini temizle (sadece harf ve rakam kalacak, küçük harfe çevir)
        const cleanGroupName = groupName
          .replace(/[^a-zA-Z0-9]/g, "")
          .toLowerCase();

        const filtered = response.data.filter((student) => {
          if (student.role === "admin") return false;

          const cleanStudentGroup = student.group
            .replace(/[^a-zA-Z0-9]/g, "")
            .toLowerCase();
          return cleanStudentGroup === cleanGroupName;
        });

        setStudents(filtered);
        console.log("Öğrenciler:", filtered);
      } catch (error) {
        console.log("Kullanıcılar alınamadı", error);
      }
    };

    fetchStudents();
  }, [groupName]);

  return (
    <div className="group-card">
      <h2>{groupName}</h2>
      <ul>
        {students.length === 0 && <li>Bu grupta öğrenci yok.</li>}
        {students.map((student) => (
          <li key={student._id}>
            {student.firstName} {student.lastName}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default GroupCard;
