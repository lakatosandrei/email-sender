// ESM
import Fastify from 'fastify';
import cors from "@fastify/cors";
import routes from './src/routes/index.js';


/**
 * @type {import('fastify').FastifyInstance} Instance of Fastify
 */
const fastify = Fastify({
  logger: true
});

// Register CORS
fastify.register(cors, {
  origin: "*", // allow all origins (change in production)
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
});

fastify.register(routes);

fastify.listen({ port: process.env.PORT }, function (err, address) {
  if (err) {
    fastify.log.error(err)
    process.exit(1)
  }
  // Server is now listening on ${address}
})
