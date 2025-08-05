import { useEffect, useState } from "react";
import axios from "axios";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import "../style/QuestionsList.css";

function QuestionsList() {
  const [questions, setQuestions] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [topics, setTopics] = useState([]);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/questions");
      setQuestions(res.data);

      const saved = localStorage.getItem("topicsOrder");
      if (saved) {
        setTopics(JSON.parse(saved));
      } else {
        const uniqueTopics = [...new Set(res.data.map((q) => q.topic))];
        setTopics(uniqueTopics);
        localStorage.setItem("topicsOrder", JSON.stringify(uniqueTopics));
      }
    } catch (err) {
      console.error("❌ Sualları çəkmək mümkün olmadı:", err);
    }
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const newTopics = Array.from(topics);
    const [moved] = newTopics.splice(result.source.index, 1);
    newTopics.splice(result.destination.index, 0, moved);
    setTopics(newTopics);
    localStorage.setItem("topicsOrder", JSON.stringify(newTopics));
  };

  const handleDeleteTopic = async (topic) => {
    if (window.confirm(`${topic} mövzusunu silmək istədiyinizə əminsiniz?`)) {
      try {
        await axios.delete(
          `http://localhost:5000/api/questions/delete-topic/${topic}`
        );

        const updatedTopics = topics.filter((t) => t !== topic);
        setTopics(updatedTopics);
        localStorage.setItem("topicsOrder", JSON.stringify(updatedTopics));
        setQuestions(questions.filter((q) => q.topic !== topic));

        if (selectedTopic === topic) setSelectedTopic(null);
      } catch (err) {
        console.error("❌ Mövzu silinərkən xəta:", err);
      }
    }
  };

  const handleDeleteBlock = async (topic, blockNumber) => {
    if (
      window.confirm(
        `${topic} mövzusundakı Blok ${blockNumber}-i silmək istədiyinizə əminsiniz?`
      )
    ) {
      try {
        await axios.delete(
          `http://localhost:5000/api/questions/delete-block/${topic}/${blockNumber}`
        );
        setQuestions(
          questions.filter(
            (q) =>
              !(q.topic === topic && q.blockNumber === parseInt(blockNumber))
          )
        );
      } catch (err) {
        console.error("❌ Blok silinərkən xəta:", err);
      }
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (window.confirm("Bu sualı silmək istədiyinizə əminsiniz?")) {
      try {
        await axios.delete(`http://localhost:5000/api/questions/${id}`);
        setQuestions(questions.filter((q) => q._id !== id));
      } catch (err) {
        console.error("❌ Sual silinərkən xəta:", err);
      }
    }
  };

  const filteredByTopic = selectedTopic
    ? questions.filter((q) => q.topic === selectedTopic)
    : [];

  const groupedByBlock = {};
  for (const q of filteredByTopic) {
    if (!groupedByBlock[q.blockNumber]) {
      groupedByBlock[q.blockNumber] = [];
    }
    groupedByBlock[q.blockNumber].push(q);
  }

  return (
    <div className="questions-page">
      <h2 style={{ fontSize: "20px" }}>📚 Mövzular</h2>

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="topics-list">
          {(provided) => (
            <div
              className="topics-container"
              {...provided.droppableProps}
              ref={provided.innerRef}
            >
              {topics.map((topic, index) => (
                <Draggable
                  key={topic}
                  draggableId={`topic-${topic}`}
                  index={index}
                >
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      className="topic-button-wrapper"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                      }}
                    >
                      <button
                        className={`topic-button ${
                          selectedTopic === topic ? "active" : ""
                        }`}
                        onClick={() =>
                          setSelectedTopic((prev) =>
                            prev === topic ? null : topic
                          )
                        }
                      >
                        {topic}
                      </button>
                      <button
                        className="delete-topic-btn"
                        onClick={() => handleDeleteTopic(topic)}
                        style={{
                          background: "red",
                          color: "white",
                          border: "none",
                          padding: "5px 10px",
                          cursor: "pointer",
                          borderRadius: "4px",
                        }}
                      >
                        ❌
                      </button>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {selectedTopic && (
        <div>
          <h3 className="selected-topic-title">🧩 Mövzu: {selectedTopic}</h3>

          {Object.entries(groupedByBlock).map(([blockNum, blockQuestions]) => (
            <div key={blockNum} className="block-card">
              <h4
                style={{
                  fontSize: "16px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  justifyContent: "space-between",
                }}
              >
                🔢 Blok {blockNum}
                <button
                  className="delete-block-btn"
                  onClick={() => handleDeleteBlock(selectedTopic, blockNum)}
                >
                  ❌
                </button>
              </h4>

              <div className="questions-grid">
                {blockQuestions.slice(0, 2).map((q) => (
                  <div
                    key={q._id}
                    className={`question-card ${
                      q.type === "example" ? "example-bg" : "homework-bg"
                    }`}
                  >
                    <h5>
                      {q.type === "example"
                        ? "✨ Örnək Sual"
                        : "📝 Ev Tapşırığı"}
                    </h5>
                    <p>
                      <strong>Mövzu:</strong> {q.topic}
                    </p>
                    <p>
                      <strong>Çətinlik:</strong> {q.difficulty}
                    </p>
                    <p>
                      <strong>Kateqoriya:</strong> {q.category}
                    </p>
                    <p>
                      <strong>Sual qrupu:</strong>{" "}
                      {q.type === "example" ? "Örnek" : "Ev Ödevi"}
                    </p>

                    <div>
                      <p>
                        <strong>Sual şəkli:</strong>
                      </p>
                      <img
                        src={q.imageUrl}
                        alt="Sual"
                        className="question-img"
                        onClick={() => setSelectedImage(q.imageUrl)}
                      />
                    </div>

                    {q.answerImageUrl && (
                      <div>
                        <p>
                          <strong>Cavab şəkli (Doğru cavab):</strong>
                        </p>
                        <img
                          src={q.answerImageUrl}
                          alt="Doğru Cavab"
                          className="answer-img small"
                          onClick={() => setSelectedImage(q.answerImageUrl)}
                        />
                      </div>
                    )}

                    {q.type === "example" && (
                      <div className="variant-container">
                        {["A", "B", "C", "D", "E"].map(
                          (key) =>
                            q[`answerImage_${key}`] && (
                              <div key={key}>
                                <p>Variant {key}:</p>
                                <img
                                  src={q[`answerImage_${key}`]}
                                  alt={`Variant ${key}`}
                                  className="variant-img"
                                  onClick={() =>
                                    setSelectedImage(q[`answerImage_${key}`])
                                  }
                                />
                              </div>
                            )
                        )}
                      </div>
                    )}

                    <button
                      className="delete-question-btn"
                      onClick={() => handleDeleteQuestion(q._id)}
                    >
                      ❌ Sualı Sil
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedImage && (
        <div className="image-modal" onClick={() => setSelectedImage(null)}>
          <img src={selectedImage} alt="Böyük Şəkil" className="modal-img" />
        </div>
      )}
    </div>
  );
}

export default QuestionsList;
