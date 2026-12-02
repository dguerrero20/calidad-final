
Feature: Gestión de citas del Centro Odontológico

  Scenario: Registrar una cita con datos válidos
    Given que el usuario ingresa al sistema
    And accede al módulo de citas
    When completa los datos obligatorios de la cita
    And presiona el botón Registrar cita
    Then el sistema guarda la cita correctamente
    And muestra la cita en el listado

    Scenario: Evitar registrar citas duplicadas
    Given que existe una cita registrada
    When intento registrar otra cita con el mismo odontólogo
    And la misma fecha y hora
    Then el sistema debe impedir el registro
    And debe mostrar un mensaje de horario ocupado

    Scenario: Impedir registrar una cita con campos obligatorios vacíos
    Given que el usuario se encuentra en el módulo de citas
    When intenta registrar una cita sin completar los campos obligatorios
    Then el sistema debe impedir el registro
    And debe mostrar un mensaje indicando que los campos son obligatorios