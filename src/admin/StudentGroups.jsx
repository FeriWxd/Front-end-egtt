import GroupCard from "./GroupCard";
import React from "react";
import "../style/StudentGroups.css"; // Assuming you have a CSS file for styling the groups

const StudentGroups = () => {
  const groups = [
    { name: "9/C" },
    { name: "11/B" },
    { name: "11/C" },
    { name: "9/A" },
    { name: "9/B" },
    { name: "11/A" },
  ];

  return (
    <div className="student-groups-container">
      <h1>Öğrenci Grupları</h1>
      <div className="groups-grid">
        {groups.map((group, index) => (
          <GroupCard key={group.name || index} groupName={group.name} />
        ))}
      </div>
    </div>
  );
};

export default StudentGroups;
