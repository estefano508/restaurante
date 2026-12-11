package edu.org.clientes.soap;

import edu.org.clientes.soap.dto.ClienteSoapResponse;
import edu.org.clientes.soap.dto.ListarClientesSoapResponse;
import edu.org.clientes.soap.dto.RegistrarClienteSoapResponse;
import jakarta.xml.bind.JAXBContext;
import jakarta.xml.bind.Marshaller;
import org.junit.jupiter.api.Test;

import java.io.StringWriter;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertTrue;

class ClientesSoapDtoTest {

    @Test
    void serializaRespuestasSoapConRaicesYNamespaceEsperados() throws Exception {
        JAXBContext context = JAXBContext.newInstance(
                RegistrarClienteSoapResponse.class, ListarClientesSoapResponse.class);
        Marshaller marshaller = context.createMarshaller();
        marshaller.setProperty(Marshaller.JAXB_FRAGMENT, true);

        StringWriter registrationXml = new StringWriter();
        marshaller.marshal(new RegistrarClienteSoapResponse(
                7, "0931811087", "Ana Pérez", "ana@example.com"), registrationXml);
        assertTrue(registrationXml.toString().contains("registrarClienteResponse"));
        assertTrue(registrationXml.toString().contains(ClienteSoapResponse.NAMESPACE));

        StringWriter listingXml = new StringWriter();
        marshaller.marshal(new ListarClientesSoapResponse(List.of(
                new ClienteSoapResponse(7, "0931811087", "Ana Pérez", "ana@example.com"))), listingXml);
        assertTrue(listingXml.toString().contains("listarClientesResponse"));
        assertTrue(listingXml.toString().contains("cliente"));
    }
}
