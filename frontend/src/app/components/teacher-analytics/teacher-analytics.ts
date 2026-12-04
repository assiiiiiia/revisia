import {
  Component,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-teacher-analytics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './teacher-analytics.html',
  styleUrl: './teacher-analytics.css'
})
export class TeacherAnalytics implements AfterViewInit, OnDestroy {

  @ViewChild('performanceCanvas')
  performanceCanvas!: ElementRef<HTMLCanvasElement>;

  @ViewChild('quizCanvas')
  quizCanvas!: ElementRef<HTMLCanvasElement>;

  @ViewChild('distributionCanvas')
  distributionCanvas!: ElementRef<HTMLCanvasElement>;

  private performanceChart?: Chart;
  private quizChart?: Chart;
  private distributionChart?: Chart;

  // Temporary example statistics
  stats = [
    {
      title: 'Total quizzes',
      value: 24,
      description: 'Quizzes created',
      icon: '📝'
    },
    {
      title: 'Total students',
      value: 86,
      description: 'Students participating',
      icon: '👩‍🎓'
    },
    {
      title: 'Average score',
      value: '78%',
      description: 'Across all quizzes',
      icon: '📈'
    },
    {
      title: 'Completion rate',
      value: '92%',
      description: 'Quiz completion',
      icon: '✓'
    }
  ];

  recentActivity = [
    {
      student: 'Lina Ahmed',
      quiz: 'Introduction to AI',
      score: '90%',
      date: 'Today'
    },
    {
      student: 'Yacine Karim',
      quiz: 'Database Fundamentals',
      score: '75%',
      date: 'Yesterday'
    },
    {
      student: 'Sara Amine',
      quiz: 'Introduction to AI',
      score: '85%',
      date: 'Yesterday'
    },
    {
      student: 'Amir Nabil',
      quiz: 'Computer Networks',
      score: '60%',
      date: '2 days ago'
    }
  ];

  ngAfterViewInit(): void {
    this.createPerformanceChart();
    this.createQuizChart();
    this.createDistributionChart();
  }

  private createPerformanceChart(): void {
    this.performanceChart = new Chart(
      this.performanceCanvas.nativeElement,
      {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          datasets: [{
            label: 'Average score',
            data: [62, 68, 65, 74, 79, 84],
            borderColor: '#9b8acb',
            backgroundColor: 'rgba(155, 138, 203, 0.15)',
            fill: true,
            tension: 0.4,
            pointRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
              ticks: {
                callback: value => `${value}%`
              }
            }
          }
        }
      }
    );
  }

  private createQuizChart(): void {
    this.quizChart = new Chart(
      this.quizCanvas.nativeElement,
      {
        type: 'bar',
        data: {
          labels: [
            'Introduction to AI',
            'Databases',
            'Networks',
            'Programming'
          ],
          datasets: [{
            label: 'Average score',
            data: [85, 72, 68, 91],
            backgroundColor: [
              '#b8a8dc',
              '#a8c7b5',
              '#e8b8c5',
              '#f0d39b'
            ],
            borderRadius: 8,
            maxBarThickness: 45
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
              ticks: {
                callback: value => `${value}%`
              }
            }
          }
        }
      }
    );
  }

  private createDistributionChart(): void {
    this.distributionChart = new Chart(
      this.distributionCanvas.nativeElement,
      {
        type: 'doughnut',
        data: {
          labels: ['Excellent', 'Good', 'Average', 'Needs improvement'],
          datasets: [{
            data: [30, 35, 25, 10],
            backgroundColor: [
              '#a8c7b5',
              '#b8a8dc',
              '#f0d39b',
              '#e8b8c5'
            ],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '68%',
          plugins: {
            legend: {
              position: 'bottom'
            }
          }
        }
      }
    );
  }

  ngOnDestroy(): void {
    this.performanceChart?.destroy();
    this.quizChart?.destroy();
    this.distributionChart?.destroy();
  }
}