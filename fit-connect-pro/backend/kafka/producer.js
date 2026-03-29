import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "fitconnect-app",
  brokers: ["localhost:9092"],
});

const producer = kafka.producer();

// 🔥 ADMIN for topic creation
const admin = kafka.admin();

let isTopicCreated = false;

export const sendBookingEvent = async (data) => {
  await producer.connect();

  // ✅ Create topic ONLY ONCE
  if (!isTopicCreated) {
    await admin.connect();

    await admin.createTopics({
      topics: [
        {
          topic: "booking-created",
          numPartitions: 1,
        },
      ],
    });

    console.log("📦 Topic created (if not exists)");

    await admin.disconnect();
    isTopicCreated = true;
  }

  // ✅ Send message
  await producer.send({
    topic: "booking-created",
    messages: [{ value: JSON.stringify(data) }],
  });

  console.log("📤 Event sent to Kafka");
};