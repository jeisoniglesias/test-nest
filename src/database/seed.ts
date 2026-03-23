import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';

// Entidades
import { User } from '../users/entities/user.entity';
import { UserRole } from '../users/entities/user-role.entity';
import { Category } from '../categories/entities/category.entity';
import { Product } from '../products/entities/product.entity';

const dataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'robotech_db',
  entities: [User, UserRole, Category, Product],
  synchronize: true,
});

async function seed() {
  await dataSource.initialize();
  console.log('🌱 Iniciando seed...');

  // ─── Categorías ───────────────────────────────────────────────
  const categoryRepo = dataSource.getRepository(Category);
  const categoriesData = [
    { name: 'Kits de Robótica',      description: 'Kits completos para construir robots', slug: 'kits-robotica' },
    { name: 'Microcontroladores',    description: 'Arduino, Raspberry Pi y placas de desarrollo', slug: 'microcontroladores' },
    { name: 'Sensores',              description: 'Sensores para robótica e IoT', slug: 'sensores' },
    { name: 'Motores y Actuadores',  description: 'Motores DC, servo y paso a paso', slug: 'motores-actuadores' },
    { name: 'Componentes Electrónicos', description: 'Resistencias, LEDs y componentes básicos', slug: 'componentes-electronicos' },
  ];

  const categories: Record<string, Category> = {};
  for (const data of categoriesData) {
    let cat = await categoryRepo.findOne({ where: { slug: data.slug } });
    if (!cat) {
      cat = categoryRepo.create(data);
      await categoryRepo.save(cat);
    }
    categories[data.slug] = cat;
  }
  console.log('✅ Categorías creadas');

  // ─── Productos ────────────────────────────────────────────────
  const productRepo = dataSource.getRepository(Product);
  const productsData = [
    {
      name: 'Arduino Uno R3 Starter Kit',
      description: 'Kit completo con placa, sensores, LEDs, protoboard y más de 50 componentes. Perfecto para principiantes.',
      categoryId: categories['microcontroladores'].id,
      price: 49.99, stockQuantity: 45, lowStockThreshold: 10,
      imageUrl: 'https://images.pexels.com/photos/2599244/pexels-photo-2599244.jpeg',
      isFeatured: true, salesCount: 127, averageRating: 4.5,
    },
    {
      name: 'Raspberry Pi 4 Model B (8GB)',
      description: 'Raspberry Pi con 8GB RAM. Ideal para proyectos de robótica, domótica y aprendizaje. Incluye disipadores y fuente.',
      categoryId: categories['microcontroladores'].id,
      price: 89.99, stockQuantity: 32, lowStockThreshold: 10,
      imageUrl: 'https://images.pexels.com/photos/442150/pexels-photo-442150.jpeg',
      isFeatured: true, salesCount: 98, averageRating: 4.8,
    },
    {
      name: 'Brazo Robótico Avanzado 6 Ejes',
      description: 'Brazo robótico de 6 ejes con servos de precisión. Programable con Arduino o Raspberry Pi. Ideal para educación y hobistas.',
      categoryId: categories['kits-robotica'].id,
      price: 249.99, stockQuantity: 15, lowStockThreshold: 5,
      imageUrl: 'https://images.pexels.com/photos/2085831/pexels-photo-2085831.jpeg',
      isFeatured: true, salesCount: 45, averageRating: 4.7,
    },
    {
      name: 'Sensor Ultrasonido HC-SR04',
      description: 'Módulo de medición ultrasónico con rango de 2cm a 400cm. Ideal para evitar obstáculos en robots.',
      categoryId: categories['sensores'].id,
      price: 5.99, stockQuantity: 150, lowStockThreshold: 20,
      imageUrl: 'https://images.pexels.com/photos/356040/pexels-photo-356040.jpeg',
      isFeatured: false, salesCount: 312, averageRating: 4.3,
    },
    {
      name: 'Servo Motor MG996R Alto Torque',
      description: 'Servo motor con engranajes metálicos y 10kg/cm de torque. Perfecto para brazos robóticos y mecanismos de dirección.',
      categoryId: categories['motores-actuadores'].id,
      price: 12.99, stockQuantity: 85, lowStockThreshold: 15,
      imageUrl: 'https://images.pexels.com/photos/163100/circuit-circuit-board-resistor-computer-163100.jpeg',
      isFeatured: false, salesCount: 156, averageRating: 4.4,
    },
    {
      name: 'Chasis Robot Car 4WD',
      description: 'Chasis completo de robot 4WD con motores, ruedas y portapilas. Fácil de armar y personalizar con tu propia electrónica.',
      categoryId: categories['kits-robotica'].id,
      price: 34.99, stockQuantity: 28, lowStockThreshold: 10,
      imageUrl: 'https://images.pexels.com/photos/1714208/pexels-photo-1714208.jpeg',
      isFeatured: true, salesCount: 89, averageRating: 4.6,
    },
    {
      name: 'MPU6050 Giroscopio Acelerómetro',
      description: 'Sensor de movimiento de 6 ejes de alta precisión. Esencial para robots de equilibrio, drones y aplicaciones de detección de movimiento.',
      categoryId: categories['sensores'].id,
      price: 8.99, stockQuantity: 95, lowStockThreshold: 15,
      imageUrl: 'https://images.pexels.com/photos/343457/pexels-photo-343457.jpeg',
      isFeatured: false, salesCount: 203, averageRating: 4.5,
    },
    {
      name: 'Motor Paso a Paso NEMA 17 + Driver A4988',
      description: 'Motor NEMA 17 con driver A4988. Posicionamiento preciso para impresoras 3D, máquinas CNC y robótica.',
      categoryId: categories['motores-actuadores'].id,
      price: 18.99, stockQuantity: 67, lowStockThreshold: 10,
      imageUrl: 'https://images.pexels.com/photos/442152/pexels-photo-442152.jpeg',
      isFeatured: false, salesCount: 134, averageRating: 4.6,
    },
    {
      name: 'Robot Humanoide DIY Kit',
      description: 'Construye tu propio robot humanoide caminante. Incluye 17 servos, controlador compatible con Arduino e instrucciones detalladas.',
      categoryId: categories['kits-robotica'].id,
      price: 189.99, stockQuantity: 8, lowStockThreshold: 5,
      imageUrl: 'https://images.pexels.com/photos/8566472/pexels-photo-8566472.jpeg',
      isFeatured: true, salesCount: 23, averageRating: 4.9,
    },
    {
      name: 'Sensor Temperatura y Humedad DHT22',
      description: 'Sensor digital de temperatura y humedad de alta precisión. Perfecto para estaciones meteorológicas y monitoreo ambiental.',
      categoryId: categories['sensores'].id,
      price: 9.99, stockQuantity: 120, lowStockThreshold: 20,
      imageUrl: 'https://images.pexels.com/photos/2582937/pexels-photo-2582937.jpeg',
      isFeatured: false, salesCount: 267, averageRating: 4.2,
    },
    {
      name: 'Matriz LED 8x8 con MAX7219',
      description: 'Pantalla LED de matriz brillante con driver MAX7219. Crea textos desplazantes y animaciones para tus proyectos.',
      categoryId: categories['componentes-electronicos'].id,
      price: 7.99, stockQuantity: 78, lowStockThreshold: 15,
      imageUrl: 'https://images.pexels.com/photos/325229/pexels-photo-325229.jpeg',
      isFeatured: false, salesCount: 189, averageRating: 4.4,
    },
    {
      name: 'Driver Motor DC L298N',
      description: 'Puente H dual para controlar motores DC y motores paso a paso. Soporta hasta 2A por canal.',
      categoryId: categories['motores-actuadores'].id,
      price: 6.99, stockQuantity: 110, lowStockThreshold: 20,
      imageUrl: 'https://images.pexels.com/photos/442153/pexels-photo-442153.jpeg',
      isFeatured: false, salesCount: 298, averageRating: 4.3,
    },
    {
      name: 'Sensor Seguidor de Línea 5 Canales',
      description: 'Sensor infrarrojo de 5 canales para seguimiento de líneas. Componente esencial para robots de competición.',
      categoryId: categories['sensores'].id,
      price: 11.99, stockQuantity: 64, lowStockThreshold: 10,
      imageUrl: 'https://images.pexels.com/photos/2582931/pexels-photo-2582931.jpeg',
      isFeatured: false, salesCount: 142, averageRating: 4.5,
    },
    {
      name: 'ESP32 WiFi + Bluetooth',
      description: 'Microcontrolador potente con WiFi y Bluetooth integrados. Perfecto para proyectos IoT y control inalámbrico de robots.',
      categoryId: categories['microcontroladores'].id,
      price: 14.99, stockQuantity: 92, lowStockThreshold: 15,
      imageUrl: 'https://images.pexels.com/photos/163125/board-printed-circuit-board-computer-electronics-163125.jpeg',
      isFeatured: false, salesCount: 176, averageRating: 4.7,
    },
    {
      name: 'Set de Cables Jumper 200 piezas',
      description: 'Set completo de más de 200 cables jumper en varios colores y longitudes. Esencial para prototipado electrónico.',
      categoryId: categories['componentes-electronicos'].id,
      price: 4.99, stockQuantity: 5, lowStockThreshold: 10,
      imageUrl: 'https://images.pexels.com/photos/442152/pexels-photo-442152.jpeg',
      isFeatured: false, salesCount: 421, averageRating: 4.1,
    },
    {
      name: 'Pinza Robótica Mecánica con Servo',
      description: 'Pinza robótica controlada por servo con fuerza de agarre ajustable. Ideal para aplicaciones de pick-and-place.',
      categoryId: categories['kits-robotica'].id,
      price: 29.99, stockQuantity: 22, lowStockThreshold: 8,
      imageUrl: 'https://images.pexels.com/photos/2599244/pexels-photo-2599244.jpeg',
      isFeatured: false, salesCount: 67, averageRating: 4.6,
    },
  ];

  for (const data of productsData) {
    const exists = await productRepo.findOne({ where: { name: data.name } });
    if (!exists) {
      const product = productRepo.create(data);
      await productRepo.save(product);
    }
  }
  console.log('✅ Productos creados');

  // ─── Usuarios de prueba ───────────────────────────────────────
  const userRepo = dataSource.getRepository(User);
  const roleRepo = dataSource.getRepository(UserRole);

  const testUsers = [
    { email: 'customer@robotech.com',   password: 'password123', fullName: 'Cliente Demo',       roles: ['customer'] },
    { email: 'admin@robotech.com',      password: 'password123', fullName: 'Administrador',       roles: ['customer', 'admin'] },
    { email: 'manager@robotech.com',    password: 'password123', fullName: 'Manager Reportes',    roles: ['customer', 'manager'] },
    { email: 'superadmin@robotech.com', password: 'password123', fullName: 'Super Administrador', roles: ['customer', 'admin', 'manager', 'super_admin'] },
  ];

  for (const userData of testUsers) {
    let user = await userRepo.findOne({ where: { email: userData.email } });
    if (!user) {
      const hashed = await bcrypt.hash(userData.password, 10);
      user = userRepo.create({ email: userData.email, password: hashed, fullName: userData.fullName });
      await userRepo.save(user);

      for (const role of userData.roles) {
        const r = roleRepo.create({ userId: user.id, role: role as any });
        await roleRepo.save(r);
      }
    }
  }
  console.log('✅ Usuarios de prueba creados');

  console.log('\n🎉 Seed completado exitosamente!\n');
  console.log('Usuarios disponibles:');
  console.log('  📧 customer@robotech.com     / password123  → rol: customer');
  console.log('  📧 admin@robotech.com        / password123  → roles: customer, admin');
  console.log('  📧 manager@robotech.com      / password123  → roles: customer, manager');
  console.log('  📧 superadmin@robotech.com   / password123  → todos los roles');

  await dataSource.destroy();
}

seed().catch((err) => {
  console.error('❌ Error en el seed:', err);
  process.exit(1);
});
