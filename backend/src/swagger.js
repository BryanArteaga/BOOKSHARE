import swaggerJSDoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API BookShare",
      version: "1.0.0",
      description: "Documentación de la API del backend BookShare",
    },
    servers: [
      {
        url: "https://staging-api-bookshare.onrender.com/",
        description: "Servidor backend en staging (Render)",
      },
    ],
  },
  apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJSDoc(options);

export default swaggerSpec;