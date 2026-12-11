package edu.org.usuario.validation;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CedulaEcuatorianaValidatorTest {

    private final CedulaEcuatorianaValidator validator =
            new CedulaEcuatorianaValidator();

    @Test
    void acceptsValidEcuadorianId() {
        assertTrue(validator.isValid("0931811087", null));
    }

    @Test
    void rejectsInvalidChecksum() {
        assertFalse(validator.isValid("0931811088", null));
    }

    @Test
    void rejectsInvalidRegionAndThirdDigit() {
        assertFalse(validator.isValid("2531811087", null));
        assertFalse(validator.isValid("0961811087", null));
    }

    @Test
    void rejectsIncorrectLengthAndNonNumericValues() {
        assertFalse(validator.isValid("093181108", null));
        assertFalse(validator.isValid("09318110a7", null));
        assertFalse(validator.isValid(null, null));
    }
}
