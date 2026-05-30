import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [tela, setTela] = useState("tela-pacientes");

  const [pacientes, setPacientes] = useState(() => {
    return JSON.parse(localStorage.getItem("ubs_pacientes")) || [];
  });

  const [consultas, setConsultas] = useState(() => {
    return JSON.parse(localStorage.getItem("ubs_consultas")) || [];
  });

  const [paciente, setPaciente] = useState({
    nome: "",
    cpf: "",
    nascimento: "",
    endereco: "",
    telefone: "",
    sus: "",
  });

  const [consulta, setConsulta] = useState({
    idPaciente: "",
    medico: "",
    data: "",
    hora: "",
    observacao: "",
  });

  useEffect(() => {
    localStorage.setItem("ubs_pacientes", JSON.stringify(pacientes));
  }, [pacientes]);

  useEffect(() => {
    localStorage.setItem("ubs_consultas", JSON.stringify(consultas));
  }, [consultas]);

  function formatarCPF(valor) {
    return valor
      .replace(/\D/g, "")
      .slice(0, 11)
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }

  function formatarTelefone(valor) {
    return valor
      .replace(/\D/g, "")
      .slice(0, 11)
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{5})(\d{1,4})$/, "$1-$2");
  }

  function formatarSUS(valor) {
    return valor
      .replace(/\D/g, "")
      .slice(0, 15)
      .replace(/(\d{3})(\d)/, "$1 $2")
      .replace(/(\d{4})(\d)/, "$1 $2")
      .replace(/(\d{4})(\d)/, "$1 $2");
  }

  function salvarPaciente(e) {
    e.preventDefault();

    const novoPaciente = {
      id: Date.now().toString(),
      ...paciente,
    };

    setPacientes([...pacientes, novoPaciente]);

    setPaciente({
      nome: "",
      cpf: "",
      nascimento: "",
      endereco: "",
      telefone: "",
      sus: "",
    });

    setTela("tela-pacientes");
  }

  function salvarConsulta(e) {
    e.preventDefault();

    const pacienteEncontrado = pacientes.find(
      (p) => p.id === consulta.idPaciente
    );

    const novaConsulta = {
      id: Date.now().toString(),
      idPaciente: consulta.idPaciente,
      nomePaciente: pacienteEncontrado
        ? pacienteEncontrado.nome
        : "Desconhecido",
      medico: consulta.medico,
      data: consulta.data,
      hora: consulta.hora,
      observacao: consulta.observacao,
      status: "Agendado",
    };

    setConsultas([...consultas, novaConsulta]);

    setConsulta({
      idPaciente: "",
      medico: "",
      data: "",
      hora: "",
      observacao: "",
    });

    setTela("tela-consultas");
  }

  function excluirPaciente(id) {
    const confirmar = window.confirm(
      "Tem certeza que deseja excluir este paciente?"
    );

    if (!confirmar) return;

    setPacientes(pacientes.filter((paciente) => paciente.id !== id));
    setConsultas(consultas.filter((consulta) => consulta.idPaciente !== id));
  }

  const consultasOrdenadas = [...consultas].sort((a, b) => {
    return new Date(`${a.data}T${a.hora}`) - new Date(`${b.data}T${b.hora}`);
  });

  return (
    <div className="container-app">
      <aside className="menu-lateral">
        <div className="cabecalho-menu">
          <i className="ph-fill ph-heartbeat"></i>
          <h2>Saúde+ Admin</h2>
        </div>

        <nav className="navegacao-menu">
          <button
            className={`btn-navegacao ${
              tela === "tela-pacientes" ? "ativo" : ""
            }`}
            onClick={() => setTela("tela-pacientes")}
          >
            <i className="ph ph-users"></i>
            Pacientes
          </button>

          <button
            className={`btn-navegacao ${
              tela === "tela-consultas" ? "ativo" : ""
            }`}
            onClick={() => setTela("tela-consultas")}
          >
            <i className="ph ph-calendar-plus"></i>
            Consultas
          </button>
        </nav>
      </aside>

      <main className="conteudo-principal">
        <header className="barra-superior"></header>

        <div className="area-conteudo">
          {tela === "tela-pacientes" && (
            <section className="tela ativo">
              <div className="cabecalho-tela">
                <div>
                  <h1>Pacientes</h1>
                  <p>Gerencie o cadastro de pacientes da unidade.</p>
                </div>

                <button
                  className="btn btn-primario"
                  onClick={() => setTela("tela-form-paciente")}
                >
                  <i className="ph ph-plus"></i> Novo Paciente
                </button>
              </div>

              <div className="cartao">
                {pacientes.length === 0 ? (
                  <div className="estado-vazio ativo">
                    <i className="ph ph-users-three"></i>
                    <p>Nenhum paciente cadastrado.</p>
                  </div>
                ) : (
                  <table className="tabela-dados">
                    <thead>
                      <tr>
                        <th>Nome</th>
                        <th>CPF</th>
                        <th>Cartão SUS</th>
                        <th>Telefone</th>
                        <th>Ações</th>
                      </tr>
                    </thead>

                    <tbody>
                      {pacientes.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <strong>{p.nome}</strong>
                          </td>
                          <td>{p.cpf}</td>
                          <td>{p.sus}</td>
                          <td>{p.telefone}</td>
                          <td>
                            <button
                              className="btn-excluir"
                              onClick={() => excluirPaciente(p.id)}
                            >
                              🗑️ Excluir
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          )}

          {tela === "tela-form-paciente" && (
            <section className="tela ativo">
              <div className="cabecalho-tela">
                <div>
                  <button
                    className="btn-voltar"
                    onClick={() => setTela("tela-pacientes")}
                  >
                    <i className="ph ph-arrow-left"></i> Voltar
                  </button>
                  <h1>Novo Paciente</h1>
                  <p>Preencha os dados do paciente abaixo.</p>
                </div>
              </div>

              <div className="cartao">
                <form onSubmit={salvarPaciente}>
                  <div className="grade-form">
                    <div className="grupo-form ocupar-2">
                      <label>Nome Completo</label>
                      <input
                        type="text"
                        required
                        value={paciente.nome}
                        onChange={(e) =>
                          setPaciente({
                            ...paciente,
                            nome: e.target.value,
                          })
                        }
                        placeholder="Ex: Maria da Silva"
                      />
                    </div>

                    <div className="grupo-form">
                      <label>CPF</label>
                      <input
                        type="text"
                        required
                        maxLength="14"
                        value={paciente.cpf}
                        onChange={(e) =>
                          setPaciente({
                            ...paciente,
                            cpf: formatarCPF(e.target.value),
                          })
                        }
                        placeholder="000.000.000-00"
                      />
                    </div>

                    <div className="grupo-form">
                      <label>Data de Nascimento</label>
                      <input
                        type="date"
                        required
                        value={paciente.nascimento}
                        onChange={(e) =>
                          setPaciente({
                            ...paciente,
                            nascimento: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="grupo-form ocupar-2">
                      <label>Endereço</label>
                      <input
                        type="text"
                        required
                        value={paciente.endereco}
                        onChange={(e) =>
                          setPaciente({
                            ...paciente,
                            endereco: e.target.value,
                          })
                        }
                        placeholder="Rua, Número, Bairro"
                      />
                    </div>

                    <div className="grupo-form">
                      <label>Telefone</label>
                      <input
                        type="tel"
                        required
                        maxLength="15"
                        value={paciente.telefone}
                        onChange={(e) =>
                          setPaciente({
                            ...paciente,
                            telefone: formatarTelefone(e.target.value),
                          })
                        }
                        placeholder="(00) 00000-0000"
                      />
                    </div>

                    <div className="grupo-form">
                      <label>Cartão SUS</label>
                      <input
                        type="text"
                        required
                        maxLength="18"
                        value={paciente.sus}
                        onChange={(e) =>
                          setPaciente({
                            ...paciente,
                            sus: formatarSUS(e.target.value),
                          })
                        }
                        placeholder="000 0000 0000 0000"
                      />
                    </div>
                  </div>

                  <div className="acoes-form">
                    <button
                      type="button"
                      className="btn btn-contorno"
                      onClick={() => setTela("tela-pacientes")}
                    >
                      Cancelar
                    </button>
                    <button type="submit" className="btn btn-primario">
                      Salvar Paciente
                    </button>
                  </div>
                </form>
              </div>
            </section>
          )}

          {tela === "tela-consultas" && (
            <section className="tela ativo">
              <div className="cabecalho-tela">
                <div>
                  <h1>Consultas</h1>
                  <p>Acompanhe os agendamentos realizados.</p>
                </div>

                <button
                  className="btn btn-primario"
                  onClick={() => setTela("tela-form-consulta")}
                >
                  <i className="ph ph-plus"></i> Nova Consulta
                </button>
              </div>

              <div className="cartao">
                {consultas.length === 0 ? (
                  <div className="estado-vazio ativo">
                    <i className="ph ph-calendar-blank"></i>
                    <p>Nenhuma consulta agendada.</p>
                  </div>
                ) : (
                  <table className="tabela-dados">
                    <thead>
                      <tr>
                        <th>Paciente</th>
                        <th>Médico</th>
                        <th>Data</th>
                        <th>Hora</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {consultasOrdenadas.map((c) => {
                        const [ano, mes, dia] = c.data.split("-");
                        const dataFormatada = `${dia}/${mes}/${ano}`;

                        return (
                          <tr key={c.id}>
                            <td>
                              <strong>{c.nomePaciente}</strong>
                            </td>
                            <td>{c.medico}</td>
                            <td>{dataFormatada}</td>
                            <td>{c.hora}</td>
                            <td>
                              <span className="cracha-status">{c.status}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          )}

          {tela === "tela-form-consulta" && (
            <section className="tela ativo">
              <div className="cabecalho-tela">
                <div>
                  <button
                    className="btn-voltar"
                    onClick={() => setTela("tela-consultas")}
                  >
                    <i className="ph ph-arrow-left"></i> Voltar
                  </button>
                  <h1>Nova Consulta</h1>
                  <p>Vincule um paciente a um médico disponível.</p>
                </div>
              </div>

              <div className="cartao">
                <form onSubmit={salvarConsulta}>
                  <div className="grade-form">
                    <div className="grupo-form ocupar-2">
                      <label>Paciente</label>
                      <select
                        required
                        value={consulta.idPaciente}
                        onChange={(e) =>
                          setConsulta({
                            ...consulta,
                            idPaciente: e.target.value,
                          })
                        }
                      >
                        <option value="">Selecione um paciente...</option>
                        {pacientes.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nome} ({p.cpf})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grupo-form ocupar-2">
                      <label>Médico</label>
                      <select
                        required
                        value={consulta.medico}
                        onChange={(e) =>
                          setConsulta({
                            ...consulta,
                            medico: e.target.value,
                          })
                        }
                      >
                        <option value="">Selecione um médico...</option>
                        <option value="Dr. Carlos (Clínico Geral)">
                          Dr. Carlos (Clínico Geral)
                        </option>
                        <option value="Dra. Ana (Pediatra)">
                          Dra. Ana (Pediatra)
                        </option>
                        <option value="Dr. Roberto (Ortopedista)">
                          Dr. Roberto (Ortopedista)
                        </option>
                        <option value="Dra. Juliana (Ginecologista)">
                          Dra. Juliana (Ginecologista)
                        </option>
                      </select>
                    </div>

                    <div className="grupo-form">
                      <label>Data da Consulta</label>
                      <input
                        type="date"
                        required
                        value={consulta.data}
                        onChange={(e) =>
                          setConsulta({
                            ...consulta,
                            data: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="grupo-form">
                      <label>Hora</label>
                      <input
                        type="time"
                        required
                        value={consulta.hora}
                        onChange={(e) =>
                          setConsulta({
                            ...consulta,
                            hora: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="grupo-form ocupar-2">
                      <label>Observação</label>
                      <textarea
                        rows="3"
                        value={consulta.observacao}
                        onChange={(e) =>
                          setConsulta({
                            ...consulta,
                            observacao: e.target.value,
                          })
                        }
                        placeholder="Informações adicionais..."
                      ></textarea>
                    </div>
                  </div>

                  <div className="acoes-form">
                    <button
                      type="button"
                      className="btn btn-contorno"
                      onClick={() => setTela("tela-consultas")}
                    >
                      Cancelar
                    </button>
                    <button type="submit" className="btn btn-primario">
                      Agendar Consulta
                    </button>
                  </div>
                </form>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;