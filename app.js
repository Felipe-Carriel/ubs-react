// Controlador Principal da Aplicação
const aplicacao = {
    // Estado
    pacientes: [],
    consultas: [],

    // Inicialização
    iniciar() {
        this.carregarDados();
        this.vincularEventos();
        this.renderizarPacientes();
        this.renderizarConsultas();
    },

    // Carregar dados do LocalStorage
    carregarDados() {
        const pacientesSalvos = localStorage.getItem('ubs_pacientes');
        const consultasSalvas = localStorage.getItem('ubs_consultas');

        if (pacientesSalvos) this.pacientes = JSON.parse(pacientesSalvos);
        if (consultasSalvas) this.consultas = JSON.parse(consultasSalvas);
    },

    // Salvar dados no LocalStorage
    salvarDados() {
        localStorage.setItem('ubs_pacientes', JSON.stringify(this.pacientes));
        localStorage.setItem('ubs_consultas', JSON.stringify(this.consultas));
    },

    // Navegação entre telas
    navegarPara(idTela) {
        // Esconder todas as telas
        document.querySelectorAll('.tela').forEach(tela => {
            tela.classList.remove('ativo');
        });

        // Mostrar tela alvo
        document.getElementById(idTela).classList.add('ativo');

        // Atualizar navegação do menu lateral se aplicável
        if (idTela === 'tela-pacientes' || idTela === 'tela-consultas') {
            document.querySelectorAll('.btn-navegacao').forEach(btn => {
                if (btn.dataset.alvo === idTela) {
                    btn.classList.add('ativo');
                } else {
                    btn.classList.remove('ativo');
                }
            });
        }
    },

    // Preparação de Formulários
    prepararFormConsulta() {
        const select = document.getElementById('consulta-paciente');
        select.innerHTML = '<option value="">Selecione um paciente...</option>';
        
        this.pacientes.forEach(paciente => {
            const option = document.createElement('option');
            option.value = paciente.id;
            option.textContent = `${paciente.nome} (${paciente.cpf})`;
            select.appendChild(option);
        });

        this.navegarPara('tela-form-consulta');
    },

    // Vinculação de Eventos
    vincularEventos() {
        // Botões de navegação
        document.querySelectorAll('.btn-navegacao').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.navegarPara(e.currentTarget.dataset.alvo);
            });
        });

        // Submit do Formulário de Paciente
        document.getElementById('form-paciente').addEventListener('submit', (e) => {
            e.preventDefault();
            this.lidarSubmitPaciente();
        });

        // Submit do Formulário de Consulta
        document.getElementById('form-consulta').addEventListener('submit', (e) => {
            e.preventDefault();
            this.lidarSubmitConsulta();
        });
    },

    // Lidar com Envios de Formulário
    lidarSubmitPaciente() {
        const novoPaciente = {
            id: Date.now().toString(),
            nome: document.getElementById('paciente-nome').value,
            cpf: document.getElementById('paciente-cpf').value,
            nascimento: document.getElementById('paciente-nascimento').value,
            endereco: document.getElementById('paciente-endereco').value,
            telefone: document.getElementById('paciente-telefone').value,
            sus: document.getElementById('paciente-sus').value
        };

        this.pacientes.push(novoPaciente);
        this.salvarDados();
        this.renderizarPacientes();
        document.getElementById('form-paciente').reset();
        this.navegarPara('tela-pacientes');
    },

    lidarSubmitConsulta() {
        const idPaciente = document.getElementById('consulta-paciente').value;
        const paciente = this.pacientes.find(p => p.id === idPaciente);

        const novaConsulta = {
            id: Date.now().toString(),
            idPaciente: idPaciente,
            nomePaciente: paciente ? paciente.nome : 'Desconhecido',
            medico: document.getElementById('consulta-medico').value,
            data: document.getElementById('consulta-data').value,
            hora: document.getElementById('consulta-hora').value,
            observacao: document.getElementById('consulta-observacao').value,
            status: 'Agendado'
        };

        this.consultas.push(novaConsulta);
        this.salvarDados();
        this.renderizarConsultas();
        document.getElementById('form-consulta').reset();
        this.navegarPara('tela-consultas');
    },

    // Renderizar Dados nas Tabelas
    renderizarPacientes() {
        const tbody = document.getElementById('corpo-tabela-pacientes');
        const tabela = tbody.parentElement;
        const estadoVazio = document.getElementById('estado-vazio-pacientes');

        tbody.innerHTML = '';

        if (this.pacientes.length === 0) {
            tabela.style.display = 'none';
            estadoVazio.classList.add('ativo');
        } else {
            tabela.style.display = 'table';
            estadoVazio.classList.remove('ativo');
            
            this.pacientes.forEach(paciente => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><strong>${paciente.nome}</strong></td>
                    <td>${paciente.cpf}</td>
                    <td>${paciente.sus}</td>
                    <td>${paciente.telefone}</td>
                `;
                tbody.appendChild(tr);
            });
        }
    },

    renderizarConsultas() {
        const tbody = document.getElementById('corpo-tabela-consultas');
        const tabela = tbody.parentElement;
        const estadoVazio = document.getElementById('estado-vazio-consultas');

        tbody.innerHTML = '';

        if (this.consultas.length === 0) {
            tabela.style.display = 'none';
            estadoVazio.classList.add('ativo');
        } else {
            tabela.style.display = 'table';
            estadoVazio.classList.remove('ativo');
            
            // Ordenar por data/hora
            const consultasOrdenadas = [...this.consultas].sort((a, b) => {
                return new Date(`${a.data}T${a.hora}`) - new Date(`${b.data}T${b.hora}`);
            });

            consultasOrdenadas.forEach(consulta => {
                // Formatar data manualmente para evitar problemas de fuso horário (YYYY-MM-DD para DD/MM/YYYY)
                const [ano, mes, dia] = consulta.data.split('-');
                const dataFormatada = `${dia}/${mes}/${ano}`;

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><strong>${consulta.nomePaciente}</strong></td>
                    <td>${consulta.medico}</td>
                    <td>${dataFormatada}</td>
                    <td>${consulta.hora}</td>
                    <td><span class="cracha-status">${consulta.status}</span></td>
                `;
                tbody.appendChild(tr);
            });
        }
    }
};

// Iniciar Aplicação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    aplicacao.iniciar();
});
