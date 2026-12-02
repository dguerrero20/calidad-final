
import { Builder, By, until } from "selenium-webdriver";

const URL = "http://localhost:5173/";

async function registrarCita() {
  const driver = await new Builder().forBrowser("chrome").build();

  try {
    await driver.get(URL);

    // 1. Esperar a que cargue el sistema
    await driver.wait(
      until.elementLocated(By.css("button")),
      10000
    );

    // 2. Abrir el formulario de nueva cita
   

    // Buscar el botón por su texto visible
    const boton = await driver.wait(async () => {
      const elementos = await driver.findElements(By.css("button"));

      for (const elemento of elementos) {
        const texto = await elemento.getText();
        if (texto.includes("Nueva cita")) return elemento;
      }

      return false;
    }, 10000);

    await boton.click();

    // 3. Esperar que aparezca el formulario
    await driver.wait(
      until.elementLocated(By.css('select[name="patient"]')),
      10000
    );

    // 4. Seleccionar el primer paciente registrado
    const paciente = await driver.findElement(
      By.css('select[name="patient"]')
    );

    await driver.wait(async () => {
      const opciones = await paciente.findElements(By.css("option"));
      return opciones.length > 1;
    }, 10000);

    const opcionesPaciente = await paciente.findElements(By.css("option"));
    await opcionesPaciente[1].click();

    // 5. Seleccionar el primer odontólogo activo
    const odontologo = await driver.findElement(
      By.css('select[name="dentist"]')
    );

    await driver.wait(async () => {
      const opciones = await odontologo.findElements(By.css("option"));
      return opciones.length > 1;
    }, 10000);

    const opcionesOdontologo = await odontologo.findElements(
      By.css("option")
    );
    await opcionesOdontologo[1].click();

    // 6. Ingresar fecha futura
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + 30);

    const fechaTexto = [
      fecha.getFullYear(),
      String(fecha.getMonth() + 1).padStart(2, "0"),
      String(fecha.getDate()).padStart(2, "0"),
    ].join("-");

    await driver.findElement(By.css('input[name="date"]'))
      .sendKeys(fechaTexto);

    // 7. Ingresar hora y motivo
    await driver.findElement(By.css('input[name="time"]'))
      .sendKeys("23:59");

    const motivo = "Prueba automatizada Selenium";
    await driver.findElement(By.css('input[name="reason"]'))
      .sendKeys(motivo);

    // 8. Registrar la cita
    await driver.findElement(
      By.css('button[type="submit"]')
    ).click();

    // 9. Comprobar el mensaje de éxito
    await driver.wait(
      until.elementLocated(
        By.xpath("//*[contains(text(),'¡La cita se registró correctamente!')]")
      ),
      15000
    );

    // 10. Comprobar que el motivo aparezca en la tabla
    await driver.wait(
      until.elementLocated(
        By.xpath(`//table//td[contains(text(),'${motivo}')]`)
      ),
      15000
    );

    console.log("PRUEBA EXITOSA: La cita se registró y aparece en el listado.");

  } catch (error) {
    console.error("PRUEBA FALLIDA:", error.message);
    process.exitCode = 1;

  } finally {
    await driver.quit();
  }
}

registrarCita();
