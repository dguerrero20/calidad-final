import { Given, When, Then, Before, After } from "@cucumber/cucumber";
import { Builder, By, until } from "selenium-webdriver";

const URL = "http://localhost:5173/";

Before(async function () {
  this.driver = await new Builder().forBrowser("chrome").build();
});

After(async function () {
  if (this.driver) {
    await this.driver.quit();
  }
});

Given("que el usuario ingresa al sistema", async function () {
  await this.driver.get(URL);

  await this.driver.wait(
    until.elementLocated(By.css("button")),
    10000
  );
});


Given("accede al módulo de citas", async function () {
  

  const nuevaCita = await this.driver.wait(async () => {
    const elementos = await this.driver.findElements(By.css("button"));

    for (const elemento of elementos) {
      if ((await elemento.getText()).includes("Nueva cita")) {
        return elemento;
      }
    }

    return false;
  }, 10000);

  await nuevaCita.click();

  await this.driver.wait(
    until.elementLocated(By.css('select[name="patient"]')),
    10000
  );
});

When("completa los datos obligatorios de la cita", async function () {
  const paciente = await this.driver.findElement(
    By.css('select[name="patient"]')
  );

  await this.driver.wait(async () => {
    const opciones = await paciente.findElements(By.css("option"));
    return opciones.length > 1;
  }, 10000);

  const opcionesPaciente = await paciente.findElements(By.css("option"));
  await opcionesPaciente[1].click();

  const odontologo = await this.driver.findElement(
    By.css('select[name="dentist"]')
  );

  await this.driver.wait(async () => {
    const opciones = await odontologo.findElements(By.css("option"));
    return opciones.length > 1;
  }, 10000);

  const opcionesOdontologo = await odontologo.findElements(By.css("option"));
  await opcionesOdontologo[1].click();

  const fecha = new Date();
  fecha.setDate(fecha.getDate() + 30);

  const fechaTexto = [
    fecha.getFullYear(),
    String(fecha.getMonth() + 1).padStart(2, "0"),
    String(fecha.getDate()).padStart(2, "0")
  ].join("-");

  await this.driver.findElement(By.css('input[name="date"]'))
    .sendKeys(fechaTexto);

  await this.driver.findElement(By.css('input[name="time"]'))
    .sendKeys("23:59");

  await this.driver.findElement(By.css('input[name="reason"]'))
    .sendKeys("Prueba automatizada Cucumber");
});

When("presiona el botón Registrar cita", async function () {
  await this.driver.findElement(
    By.css('button[type="submit"]')
  ).click();
});

Then("el sistema guarda la cita correctamente", async function () {
  await this.driver.wait(
    until.elementLocated(
      By.xpath("//*[contains(text(),'¡La cita se registró correctamente!')]")
    ),
    15000
  );
});

Then("muestra la cita en el listado", async function () {
  await this.driver.wait(
    until.elementLocated(
      By.xpath("//table//td[contains(text(),'Prueba automatizada Cucumber')]")
    ),
    15000
  );
});
Given("que existe una cita registrada", async function () {
  await this.driver.get(URL);

  await this.driver.wait(
    until.elementLocated(By.css("table")),
    10000
  );

  const filas = await this.driver.findElements(
    By.css("table tbody tr")
  );

  if (filas.length === 0) {
    throw new Error("No existen citas registradas para realizar la prueba.");
  }

  const primeraFila = filas[0];

  this.citaExistente = {
    paciente: await primeraFila.getText()
  };
});

When("intento registrar otra cita con el mismo odontólogo", async function () {
  // Se completará al configurar los datos de la cita existente.
});

When("la misma fecha y hora", async function () {
  // Se completará al configurar los datos de la cita existente.
});

Then("el sistema debe impedir el registro", async function () {
  // Se completará con la validación del resultado.
});