// server.ts
import app from './src/app';

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () =>
  console.log(`Server corriendo en puerto ${PORT}`)
);
